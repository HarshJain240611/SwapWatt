#![no_std]
use soroban_sdk::{contract, contractimpl, contracterror, contracttype, panic_with_error, Address, Env, Map};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    NotRegistered = 1,
    InsufficientEnergy = 2,
    AuctionNotFound = 3,
    AuctionClosed = 4,
    BidTooLow = 5,
    NotSeller = 6,
    AlreadyBid = 7,
    AuctionNotEnded = 8,
}

#[contracttype]
pub enum DataKey {
    Meter(Address),
    Energy(Address),
    Credit(Address),
    Auction(u64),
    Bids(u64),
    Counter,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Meter {
    pub owner: Address,
    pub production: i128,  // total units produced (simulated meter readings)
    pub consumption: i128, // total units consumed
    pub surplus: i128,     // tradable surplus = production - consumption
}

#[contracttype]
#[derive(Clone)]
pub struct Auction {
    pub id: u64,
    pub seller: Address,
    pub amount: i128,    // escrowed surplus energy (units)
    pub min_price: i128, // minimum per-unit bid
    pub end: u64,        // auction expiry timestamp
    pub status: u32,     // 0 active, 1 settled, 2 cancelled
}

#[contracttype]
#[derive(Clone)]
pub struct Bid {
    pub bidder: Address,
    pub price: i128,
}

#[contract]
pub struct Contract;

#[contractimpl]
impl Contract {
    /// Register a seller/buyer's smart meter. Idempotent: no-op if already registered.
    pub fn register_meter(env: Env, owner: Address) {
        owner.require_auth();
        // If a meter should already exist, keep the existing one untouched.
        if env.storage().persistent().has(&DataKey::Meter(owner.clone())) {
            return;
        }
        env.storage().persistent().set(
            &DataKey::Meter(owner.clone()),
            &Meter { owner, production: 0, consumption: 0, surplus: 0 },
        );
        if !env.storage().instance().has(&DataKey::Counter) {
            env.storage().instance().set(&DataKey::Counter, &0u64);
        }
    }

    /// Simulated smart-meter reporting: add produced units to meter and energy balance.
    pub fn report_production(env: Env, user: Address, produced: i128) {
        user.require_auth();
        let mut m = Self::meter(&env, &user);
        m.production += produced;
        m.surplus += produced;
        env.storage().persistent().set(&DataKey::Meter(user.clone()), &m);
        env.storage().persistent().set(&DataKey::Energy(user.clone()), &(Self::bal(&env, &user) + produced));
    }

    /// Consume energy units from a user's balance and meter.
    pub fn consume_energy(env: Env, user: Address, units: i128) {
        user.require_auth();
        let bal = Self::bal(&env, &user);
        if bal < units { panic_with_error!(&env, Error::InsufficientEnergy); }
        let mut m = Self::meter(&env, &user);
        m.consumption += units;
        m.surplus -= units;
        env.storage().persistent().set(&DataKey::Meter(user.clone()), &m);
        env.storage().persistent().set(&DataKey::Energy(user.clone()), &(bal - units));
    }

    /// Seller escrows surplus energy into an auction. Returns auction id.
    pub fn create_auction(env: Env, seller: Address, amount: i128, min_price: i128, duration_secs: u64) -> u64 {
        seller.require_auth();
        let bal = Self::bal(&env, &seller);
        if bal < amount { panic_with_error!(&env, Error::InsufficientEnergy); }
        env.storage().persistent().set(&DataKey::Energy(seller.clone()), &(bal - amount));

        let mut counter: u64 = env.storage().instance().get(&DataKey::Counter).unwrap();
        counter += 1;
        let auction = Auction {
            id: counter, seller: seller.clone(), amount, min_price,
            end: env.ledger().timestamp() + duration_secs, status: 0,
        };
        env.storage().persistent().set(&DataKey::Auction(counter), &auction);
        env.storage().instance().set(&DataKey::Counter, &counter);
        counter
    }

    /// Bidder commits a per-unit price on an active auction.
    pub fn place_bid(env: Env, bidder: Address, auction_id: u64, price: i128) {
        bidder.require_auth();
        let auction: Auction = env.storage().persistent().get(&DataKey::Auction(auction_id))
            .unwrap_or_else(|| panic_with_error!(&env, Error::AuctionNotFound));
        if auction.status != 0 || env.ledger().timestamp() >= auction.end {
            panic_with_error!(&env, Error::AuctionClosed);
        }
        if price < auction.min_price { panic_with_error!(&env, Error::BidTooLow); }
        let mut bids: Map<Address, Bid> = env.storage().persistent().get(&DataKey::Bids(auction_id)).unwrap_or(Map::new(&env));
        if bids.contains_key(bidder.clone()) { panic_with_error!(&env, Error::AlreadyBid); }
        bids.set(bidder.clone(), Bid { bidder: bidder.clone(), price });
        env.storage().persistent().set(&DataKey::Bids(auction_id), &bids);
    }

    /// Settle auction to the highest bidder; seller earns price*amount credits.
    pub fn finalize_auction(env: Env, auction_id: u64) {
        let mut auction: Auction = env.storage().persistent().get(&DataKey::Auction(auction_id))
            .unwrap_or_else(|| panic_with_error!(&env, Error::AuctionNotFound));
        if auction.status != 0 { panic_with_error!(&env, Error::AuctionClosed); }
        if env.ledger().timestamp() < auction.end { panic_with_error!(&env, Error::AuctionNotEnded); }

        let bids: Map<Address, Bid> = env.storage().persistent().get(&DataKey::Bids(auction_id)).unwrap_or(Map::new(&env));
        let mut winner: Option<Bid> = None;
        for bid in bids.values().iter() {
            if winner.is_none() || bid.price > winner.clone().unwrap().price {
                winner = Some(bid);
            }
        }

        auction.status = 1;
        env.storage().persistent().set(&DataKey::Auction(auction_id), &auction);
        env.storage().persistent().remove(&DataKey::Bids(auction_id));

        if let Some(win) = winner {
            // winner receives escrowed energy; seller earns credits
            env.storage().persistent().set(&DataKey::Energy(win.bidder.clone()), &(Self::bal(&env, &win.bidder) + auction.amount));
            env.storage().persistent().set(&DataKey::Credit(auction.seller.clone()), &(Self::credit(&env, &auction.seller) + win.price * auction.amount));
        } else {
            // no bids: return escrowed energy to seller
            env.storage().persistent().set(&DataKey::Energy(auction.seller.clone()), &(Self::bal(&env, &auction.seller) + auction.amount));
        }
    }

    /// Seller cancels an active auction before expiry and reclaims energy.
    pub fn cancel_auction(env: Env, auction_id: u64) {
        let mut auction: Auction = env.storage().persistent().get(&DataKey::Auction(auction_id))
            .unwrap_or_else(|| panic_with_error!(&env, Error::AuctionNotFound));
        auction.seller.require_auth();
        if auction.status != 0 || env.ledger().timestamp() >= auction.end {
            panic_with_error!(&env, Error::AuctionClosed);
        }
        auction.status = 2;
        env.storage().persistent().set(&DataKey::Auction(auction_id), &auction);
        env.storage().persistent().remove(&DataKey::Bids(auction_id));
        env.storage().persistent().set(&DataKey::Energy(auction.seller.clone()), &(Self::bal(&env, &auction.seller) + auction.amount));
    }

    fn meter(env: &Env, user: &Address) -> Meter {
        env.storage().persistent().get(&DataKey::Meter(user.clone()))
            .unwrap_or_else(|| panic_with_error!(env, Error::NotRegistered))
    }

    fn bal(env: &Env, user: &Address) -> i128 {
        env.storage().persistent().get(&DataKey::Energy(user.clone())).unwrap_or(0)
    }

    fn credit(env: &Env, user: &Address) -> i128 {
        env.storage().persistent().get(&DataKey::Credit(user.clone())).unwrap_or(0)
    }

    pub fn get_balance(env: Env, user: Address) -> i128 { Self::bal(&env, &user) }
    pub fn get_credit(env: Env, user: Address) -> i128 { Self::credit(&env, &user) }
    /// Returns None if the meter has not been registered (no panic).
    pub fn get_meter(env: Env, owner: Address) -> Option<Meter> {
        env.storage().persistent().get(&DataKey::Meter(owner))
    }
    pub fn get_auction(env: Env, auction_id: u64) -> Auction {
        env.storage().persistent().get(&DataKey::Auction(auction_id)).unwrap()
    }
}

mod test;
