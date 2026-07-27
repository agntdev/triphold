# Holiday Planner & Booking Bot — Bot specification

**Archetype:** booking

**Voice:** warm and helpful — write every user-facing message, button label, error, and empty state in this voice.

A Telegram bot that helps users plan and book holidays by searching for flights, hotels, and experiences through a catalog-style interface. It allows users to place provisional holds on options and provides links to complete payments on partner sites.

> This is the complete contract for the bot. Implement EVERY entry point, flow, feature, integration, and edge case below. The completeness review checks the bot against this document after each build pass.

## Primary audience

- leisure travelers
- holiday planners

## Success criteria

- User successfully places a hold on a flight, hotel, or experience option
- User receives a confirmation message with a provider payment link
- Admin receives a notification when a hold is placed or expires

## Entry points

Every feature must be reachable from the bot's command/button surface (button-first; only /start and /help are slash commands).

- **/start** (command, actor: user, command: /start) — Open the main menu
- **Flights** (button, actor: user, callback: catalog:flights) — Search for flight options
  - inputs: origin, destination, dates, passengers
  - outputs: flight search results
- **Hotels** (button, actor: user, callback: catalog:hotels) — Search for hotel options
  - inputs: destination, dates, rooms, guests
  - outputs: hotel search results
- **Experiences** (button, actor: user, callback: catalog:experiences) — Search for local experience options
  - inputs: location, dates, participants
  - outputs: experience search results
- **Recent Searches** (button, actor: user, callback: catalog:recent) — View recently searched items

## Flows

### Onboarding
_Trigger:_ /start

1. Welcome message
2. Optional profile collection

_Data touched:_ user profile

### Flight Search
_Trigger:_ catalog:flights

1. Select origin
2. Select destination
3. Select dates
4. Select passengers
5. Show flight results

_Data touched:_ search queries, flight offers

### Hotel Search
_Trigger:_ catalog:hotels

1. Select destination
2. Select dates
3. Select rooms and guests
4. Show hotel results

_Data touched:_ search queries, hotel offers

### Experience Search
_Trigger:_ catalog:experiences

1. Select location
2. Select dates
3. Select participants
4. Show experience results

_Data touched:_ search queries, experience offers

### Hold Placement
_Trigger:_ hold:place

1. Confirm hold details
2. Create hold
3. Show hold confirmation

_Data touched:_ holds, notifications

### Hold Expiry
_Trigger:_ hold:expiry

1. Send pre-expiry reminder
2. Send expiry notification

_Data touched:_ holds, notifications

## Data entities

Durable data (must survive a restart) uses the toolkit's persistent store, never in-memory maps.

- **User Profile** _(retention: persistent)_ — User's contact information and preferences
  - fields: name, contact, preferences
- **Search Queries** _(retention: persistent)_ — User's search parameters for trips
  - fields: trip type, dates, passengers/rooms
- **Flight Offers** _(retention: session)_ — Available flight options from providers
  - fields: provider, price estimate, availability window
- **Hotel Offers** _(retention: session)_ — Available hotel options from providers
  - fields: provider, price estimate, availability window
- **Experience Offers** _(retention: session)_ — Available local experience options from providers
  - fields: provider, price estimate, availability window
- **Holds** _(retention: persistent)_ — Provisional reservations made by users
  - fields: hold id, expiry, user, item
- **Notifications** _(retention: persistent)_ — Messages sent to users and admins
  - fields: content, timestamp, recipient

## Integrations

- **Telegram** (required) — Bot API messaging
Call external APIs against their real contract (correct endpoints, ids, params); credentials from env. Do not fake responses.

## Owner controls

- Configure hold expiry duration
- View all active holds
- Receive admin notifications in a single chat

## Notifications

- Hold confirmation to user
- Hold confirmation to admin
- Pre-expiry reminder to user
- Expiry notification to admin

## Permissions & privacy

- Collects minimal user contact information for hold details and notifications
- Stores user profile and search history for convenience

## Edge cases

- User tries to place a hold without completing the search form
- User tries to extend a hold beyond its expiry
- Provider API returns no results for a search

## Required tests

- Verify that a user can place a hold and receive a confirmation message
- Verify that an admin receives a notification when a hold is placed
- Verify that hold expiry reminders are sent to users and admins

## Assumptions

- Provider integrations are abstracted as search endpoints
- Hold expiry is set to 24 hours by default
- User profile is collected only when a hold is placed
