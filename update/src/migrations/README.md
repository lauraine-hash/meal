# Migrations

Run these in order against your existing `meal_pref` database.

## 001_auto_payout.sql

Adds automatic restaurant owner payouts (CamPay disbursement) support.

**Before running:**
- Back up your database first - this converts `orders` and `order_items`
  from MyISAM to InnoDB, which is a real schema change.

**How to run (WAMP / phpMyAdmin):**
1. Open phpMyAdmin → select the `meal_pref` database.
2. Go to the "SQL" tab.
3. Paste the contents of `001_auto_payout.sql` and run it.

**After running, one manual step in CamPay itself:**
- Log into your CamPay dashboard → your app's settings.
- Find **"API withdrawal"** and turn it on. It's off by default, even
  with valid credentials - disbursement (`/withdraw/`) requests will be
  rejected until this is enabled.
- Also check your **CamPay balance** (`GET /balance/`, or in the
  dashboard directly) has enough on the relevant carrier (MTN/Orange)
  before expecting payouts to succeed - CamPay returns error `ER301` if
  you try to withdraw more than you currently hold for that carrier.

**What this unlocks:**
- Restaurant owners marking an order "completed" starts a 2-hour dispute
  window (see `server/config/payoutCron.js`).
- If no problem is reported by the customer in that window, the order is
  automatically paid out to the owner's phone via CamPay - no admin
  action needed.
- Customers can report a problem from "My Orders" any time before
  payout, which permanently blocks automatic payout for that order.

## 002_seed_bafoussam_restaurants.sql

Seeds 8 real restaurants in Bafoussam (with real GPS coordinates from
Google Places) so the map/nearby-restaurants feature has real data to
show instead of the Yaounde placeholder rows.

**Before running:**
- Generate a real bcrypt hash for the placeholder owner password:
  ```
  node -e "console.log(require('bcryptjs').hashSync('Bafoussam2026!', 10))"
  ```
- Find-and-replace every `REPLACE_WITH_BCRYPT_HASH` in the file with that
  output (same password for all 8, so it's the same hash each time).

**How to run:** same as above - paste into phpMyAdmin's SQL tab for the
`meal_pref` database. This one only inserts rows (creates 8 owner user
accounts + 8 restaurants) - no `ALTER TABLE`, so it's safe regardless of
whether you've run 001 or not.

**What you get:** La Terrasse, Friends Chickens, Restaurant Lounge
Omulema, ASAT Restaurant, Restaurant SIM, Happy Land, Ets Delice Cuisine
Restaurant, and Cafe Restaurant Chez King's - all in Bafoussam, all with
real addresses/phone numbers/coordinates. Each has its own placeholder
owner account (login with the owner's email above + the password you
hashed) so you can log in as any of them to add menus, etc.
