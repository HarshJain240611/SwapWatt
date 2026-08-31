#![cfg(test)]
use super::*;
use soroban_sdk::{Address, Env};
use soroban_sdk::testutils::{Address as _, Ledger as _};

fn new_env() -> Env {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1000);
    env
}

fn register_all(env: &Env, client: &ContractClient) -> (Address, Address, Address) {
    let seller = Address::generate(env);
    let buyer = Address::generate(env);
    let buyer2 = Address::generate(env);
    client.register_meter(&seller);
    client.register_meter(&buyer);
    client.register_meter(&buyer2);
    (seller, buyer, buyer2)
}

#[test]
fn test_register_idempotent_and_production() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, _b, _b2) = register_all(&env, &client);

    // Registration is idempotent: calling again must not reset the meter.
    client.register_meter(&seller);
    let meter = client.get_meter(&seller).unwrap();
    assert_eq!(meter.owner, seller);
    assert_eq!(meter.production, 0);

    client.report_production(&seller, &100);
    client.report_production(&seller, &50);
    client.consume_energy(&seller, &30);
    assert_eq!(client.get_balance(&seller), 120);

    let meter = client.get_meter(&seller).unwrap();
    assert_eq!(meter.owner, seller);
    assert_eq!(meter.production, 150);
    assert_eq!(meter.consumption, 30);
    assert_eq!(meter.surplus, 120);
}

#[test]
fn test_get_meter_returns_none_when_not_registered() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let stranger = Address::generate(&env);
    // Graceful: no panic, returns None.
    assert_eq!(client.get_meter(&stranger), None);
}

#[test]
#[should_panic(expected = "HostError: Error(Contract, #1)")]
fn test_not_registered() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let stranger = Address::generate(&env);
    client.report_production(&stranger, &10);
}

#[test]
#[should_panic(expected = "HostError: Error(Contract, #2)")]
fn test_insufficient_energy_to_consume() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, _b, _b2) = register_all(&env, &client);
    client.report_production(&seller, &10);
    client.consume_energy(&seller, &20);
}

#[test]
fn test_auction_settles_to_highest_bidder() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, buyer, buyer2) = register_all(&env, &client);
    client.report_production(&seller, &100);

    let id = client.create_auction(&seller, &60, &5, &500);
    assert_eq!(client.get_balance(&seller), 40);

    let auction = client.get_auction(&id);
    assert_eq!(auction.seller, seller);
    assert_eq!(auction.amount, 60);
    assert_eq!(auction.min_price, 5);
    assert_eq!(auction.status, 0);

    client.place_bid(&buyer, &id, &7);
    client.place_bid(&buyer2, &id, &9);

    env.ledger().set_timestamp(2000);
    client.finalize_auction(&id);

    // buyer2 (9/unit) wins the 60 units
    assert_eq!(client.get_balance(&buyer2), 60);
    assert_eq!(client.get_balance(&buyer), 0);
    // seller earns 9 * 60 = 540 credits
    assert_eq!(client.get_credit(&seller), 540);
    assert_eq!(client.get_auction(&id).status, 1);
}

#[test]
#[should_panic(expected = "HostError: Error(Contract, #4)")]
fn test_cannot_bid_closed_auction() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, buyer, _b2) = register_all(&env, &client);
    client.report_production(&seller, &100);
    let id = client.create_auction(&seller, &60, &5, &500);
    client.place_bid(&buyer, &id, &7);
    env.ledger().set_timestamp(2000);
    client.finalize_auction(&id);
    // try to bid on a settled auction -> panic
    client.place_bid(&buyer, &id, &10);
}

#[test]
#[should_panic(expected = "HostError: Error(Contract, #5)")]
fn test_bid_below_min() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, buyer, _b2) = register_all(&env, &client);
    client.report_production(&seller, &100);
    let id = client.create_auction(&seller, &60, &5, &500);
    client.place_bid(&buyer, &id, &4);
}

#[test]
#[should_panic(expected = "HostError: Error(Contract, #2)")]
fn test_cannot_auction_more_than_balance() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, _b, _b2) = register_all(&env, &client);
    client.report_production(&seller, &10);
    client.create_auction(&seller, &50, &5, &500);
}

#[test]
fn test_no_bids_returns_energy_to_seller() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, _b, _b2) = register_all(&env, &client);
    client.report_production(&seller, &100);
    let id = client.create_auction(&seller, &60, &5, &500);
    assert_eq!(client.get_balance(&seller), 40);
    env.ledger().set_timestamp(2000);
    client.finalize_auction(&id);
    // unsold energy returned
    assert_eq!(client.get_balance(&seller), 100);
    assert_eq!(client.get_credit(&seller), 0);
}

#[test]
#[should_panic(expected = "HostError: Error(Contract, #7)")]
fn test_no_double_bid() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, buyer, _b2) = register_all(&env, &client);
    client.report_production(&seller, &100);
    let id = client.create_auction(&seller, &60, &5, &500);
    client.place_bid(&buyer, &id, &7);
    client.place_bid(&buyer, &id, &8);
}

#[test]
#[should_panic(expected = "HostError: Error(Contract, #4)")]
fn test_cancel_auction() {
    let env = new_env();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let (seller, _b, _b2) = register_all(&env, &client);
    client.report_production(&seller, &100);
    let id = client.create_auction(&seller, &60, &5, &500);
    assert_eq!(client.get_balance(&seller), 40);
    client.cancel_auction(&id);
    // energy returned
    assert_eq!(client.get_balance(&seller), 100);
    assert_eq!(client.get_auction(&id).status, 2);
    // cannot cancel again (already cancelled -> closed)
    client.cancel_auction(&id);
}
