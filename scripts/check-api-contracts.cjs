const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
const cache = new Map();
const calls = [];
let response;
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const module = { exports: {} }; cache.set(file, module.exports);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'exports', 'module', code)(name => {
    const target = path.resolve(path.dirname(file), name);
    if (target === path.resolve('src/services')) return {
      API_ENDPOINTS: load('src/services/endpoints.ts').API_ENDPOINTS,
      createIdempotentConfig: (_key, config) => config,
      http: Object.fromEntries(['get', 'post', 'put', 'patch', 'delete'].map(method => [method, async (...args) => { calls.push({ method, args }); return response; }])),
    };
    return load(target + '.ts');
  }, module.exports, module);
  return module.exports;
}
async function run() {
  const { bookingApi } = load('src/features/booking/services/bookingApi.ts');
  const { guestApi } = load('src/features/guest/services/guestApi.ts');
  const { billingApi } = load('src/features/billing/services/billingApi.ts');
  const { walletApi } = load('src/features/billing/services/walletApi.ts');
  const { propertyApi } = load('src/features/property/services/propertyApi.ts');
  const { adaptAvailability } = load('src/services/apiAdapters.ts');
  const { filterBookableRooms, groupBookableRoomCodes, makeSelectedRoom, bookingRequestItems, matchesBedFilter, reviewSelection } = load('src/features/booking/roomSelection.ts');
  const { stayTime, STANDARD_CHECK_IN_TIME } = load('src/features/booking/stayDates.ts');
  const { groupRoomCategoryCards } = load('src/features/property/roomCategoryCards.ts');
  response = { success: true, data: [{ roomTypeId: 'type-1', basePrice: 800000, availableRoomsCount: 3 }] };
  const availability = await bookingApi.checkAvailability('2026-10-30', '2026-10-31');
  assert.equal(availability.data[0].pricePerNight, 800000);
  assert.equal(availability.data[0].availableCount, 3);
  assert.equal(adaptAvailability({ basePrice: 0, availableRoomsCount: 0, pricePerNight: 999, availableCount: 9 }).availableCount, 0);
  assert.deepEqual(calls.at(-1).args[1].params, { checkInDate: '2026-10-30', checkOutDate: '2026-10-31' });
  assert.equal(stayTime('16:30', STANDARD_CHECK_IN_TIME), '16:30');
  assert.equal(stayTime('25:00', STANDARD_CHECK_IN_TIME), '14:00');
  assert.equal(matchesBedFilter('1 giường đôi', 'SINGLE'), false);
  assert.equal(matchesBedFilter('1 giường đôi và 1 giường đơn', 'SINGLE'), true);
  assert.equal(matchesBedFilter('1 giường đôi và 1 giường đơn', 'DOUBLE'), true);
  assert.equal(matchesBedFilter('2 giường Twin', 'DOUBLE'), false);
  assert.equal(matchesBedFilter('1 giường Queen', 'DOUBLE'), true);
  const singleRoom = { ...availability.data[0], maxOccupancy: 1, bedConfiguration: '1 giường đơn' };
  assert.deepEqual(filterBookableRooms([singleRoom], undefined, ''), [singleRoom]);
  assert.equal(makeSelectedRoom(singleRoom, undefined).adults, 1);
  const villaUnit = { roomId: 'villa-1', roomNumber: 'V-01', zoneName: 'Khu Villa ven biển', floor: null, available: true };
  const villa = { roomTypeId: 'villa-type', lodgingKind: 'VILLA', availableCount: 1, maxOccupancy: 6, pricePerNight: 2200000, availableRooms: [villaUnit] };
  const family = { adults: 4, children: 2 };
  assert.deepEqual(filterBookableRooms([
    villa,
    { ...villa, roomTypeId: 'booked-villa', availableCount: 0 },
    { ...villa, roomTypeId: 'small-villa', maxOccupancy: 4 },
    { ...villa, roomTypeId: 'bungalow-type', lodgingKind: 'BUNGALOW' },
  ], family, 'VILLA'), [villa]);
  const chosenVilla = makeSelectedRoom(villa, family, villaUnit);
  assert.equal(chosenVilla.roomZoneName, villaUnit.zoneName);
  assert.deepEqual(bookingRequestItems([chosenVilla]), [{
    roomTypeId: 'villa-type', roomId: 'villa-1', quantity: 1, ...family,
  }]);
  const alternate = { ...villaUnit, roomId: 'villa-2', roomNumber: 'V-02' };
  assert.equal(reviewSelection([chosenVilla], [{ ...villa, availableRooms: [alternate] }]).removed, 1);
  assert.equal(reviewSelection([chosenVilla], [{ ...villa, availableRooms: [villaUnit] }]).removed, 0);
  const standard = { roomCategoryId: 'std', roomCategoryName: 'Tiêu chuẩn', tierLevel: 1 };
  const seaRoom = { roomId: '101', roomNumber: '101', floor: 1, available: true };
  const gardenRoom = { roomId: '102', roomNumber: '102', floor: 1, viewType: 'GARDEN', available: true };
  const standardSea = { ...standard, roomTypeId: 'std-sea', maxOccupancy: 2, viewType: 'OCEAN', pricePerNight: 800000,
    availableCount: 1, availableRooms: [seaRoom, { ...seaRoom, roomId: 'occupied', available: false }] };
  const standardGarden = { ...standardSea, roomTypeId: 'std-garden', maxOccupancy: 3, availableRooms: [gardenRoom] };
  const grouped = groupBookableRoomCodes([standardSea, standardGarden, { ...villa, ...standard }]);
  assert.equal(grouped.categories.length, 1);
  assert.deepEqual(grouped.categories[0].views.get('OCEAN'), [{ roomType: standardSea, room: seaRoom }]);
  assert.deepEqual(grouped.categories[0].views.get('GARDEN'), [{ roomType: standardGarden, room: gardenRoom }]);
  assert.equal(grouped.otherRooms[0].lodgingKind, 'VILLA');
  assert.deepEqual(bookingRequestItems([
    makeSelectedRoom(standardGarden, { adults: 3, children: 0 }, gardenRoom),
  ]), [{ roomTypeId: 'std-garden', roomId: '102', adults: 3, children: 0, quantity: 1 }]);
  const categoryCards = groupRoomCategoryCards([
    { ...standard, basePrice: 800000 },
    { ...standard, basePrice: 600000 },
    { ...standard, basePrice: 300000, lodgingKind: 'VILLA' },
  ]);
  assert.equal(categoryCards.length, 1);
  assert.equal(categoryCards[0].startingPrice, 600000);
  response = { success: true, data: { items: [{ id: 'b-1', guestName: 'Guest', guestPhone: '0900000000' }] } };
  const bookings = await bookingApi.getBookings({ page: 2, size: 10 });
  assert.equal(bookings.data.items[0].customerName, 'Guest');
  assert.equal(bookings.data.items[0].customerPhone, '0900000000');
  const stay = { checkInDate: '2026-10-30', checkOutDate: '2026-10-31', expectedCheckInTime: '16:30', expectedCheckOutTime: '10:15' };
  response = { success: true, data: { id: 'b-2', ...stay } };
  const bookedStay = await bookingApi.createMyBooking({ ...stay, items: bookingRequestItems([chosenVilla]), fullName: 'Guest', phoneNumber: '0900000000' });
  assert.equal(calls.at(-1).args[1].expectedCheckInTime, '16:30');
  assert.equal(calls.at(-1).args[1].expectedCheckOutTime, '10:15');
  assert.equal(bookedStay.data.expectedCheckInTime, '16:30');
  assert.equal(bookedStay.data.expectedCheckOutTime, '10:15');
  response = { success: true, data: { items: [{ id: 'g-1', status: 'BLACKLISTED', totalStays: 4 }] } };
  const guests = await guestApi.searchGuests();
  assert.equal(guests.data.items[0].isBlacklisted, true);
  assert.equal(guests.data.items[0].totalBookings, 4);
  response = { success: true, data: [] };
  await guestApi.getGuestBookings('g-1');
  assert.equal(calls.at(-1).args[0], '/api/v1/guests/g-1/bookings');
  await bookingApi.markNoShow('b-1', 'Called guest');
  assert.equal(calls.at(-1).method, 'post');
  assert.equal(calls.at(-1).args[0], '/api/v1/bookings/b-1/no-show');
  assert.deepEqual(calls.at(-1).args[1], { note: 'Called guest' });
  const refund = { bookingCode: 'BK1', refundAmount: 1000, paymentMethod: 'CASH', reason: 'Cancellation' };
  await billingApi.createRefund(refund);
  assert.equal(calls.at(-1).args[0], '/api/v1/billing/refunds');
  assert.deepEqual(calls.at(-1).args[1], refund);
  await billingApi.createDeposit({ bookingCode: 'BK1', amount: 1000, paymentMethod: 'CASH' });
  assert.equal(calls.at(-1).args[0], '/api/v1/billing/deposits');
  const params = { vnp_TxnRef: 'BK1_123', vnp_SecureHash: 'test-signature' };
  response = { success: true, data: { success: false, message: 'Invalid signature' } };
  const result = await billingApi.verifyVnPayReturn(params);
  assert.equal(calls.at(-1).args[0], '/api/v1/billing/vnpay-return');
  assert.deepEqual(calls.at(-1).args[1].params, params);
  assert.equal(result.data.success, false);
  response = { success: true, data: [] };
  await propertyApi.getRoomCategories();
  assert.equal(calls.at(-1).args[0], '/api/v1/room-categories');
  await guestApi.getMyGuestProfile();
  assert.equal(calls.at(-1).args[0], '/api/v1/guests/me');
  response = { success: true, data: { items: [] } };
  await bookingApi.getMyBookings({ page: 0, size: 10 });
  assert.equal(calls.at(-1).args[0], '/api/v1/bookings/my');
  response = { success: true, data: { bookingId: 'b-1', itemSuggestions: [] } };
  await bookingApi.getSuggestedRooms('b-1');
  assert.equal(calls.at(-1).args[0], '/api/v1/bookings/b-1/suggested-rooms');
  response = { success: true, data: { url: '/hotelhub/uploads/rooms/a.png', filename: 'a.png', contentType: 'image/png', size: 12 } };
  await propertyApi.uploadRoomImage(new Blob(['img'], { type: 'image/png' }));
  assert.equal(calls.at(-1).method, 'post');
  assert.equal(calls.at(-1).args[0], '/api/v1/property-media/room-images');
  assert.ok(calls.at(-1).args[1] instanceof FormData);
  response = { success: true, data: [] };
  await propertyApi.uploadRoomImagesBatch([new Blob(['img1'], { type: 'image/png' }), new Blob(['img2'], { type: 'image/png' })]);
  assert.equal(calls.at(-1).method, 'post');
  assert.equal(calls.at(-1).args[0], '/api/v1/property-media/room-images/batch');
  assert.ok(calls.at(-1).args[1] instanceof FormData);
  await propertyApi.getPublicRoomsByRoomType('rt-1', 'OCEAN');
  assert.equal(calls.at(-1).method, 'get');
  assert.equal(calls.at(-1).args[0], '/api/v1/room-types/rt-1/rooms');
  assert.deepEqual(calls.at(-1).args[1].params, { viewType: 'OCEAN' });
  response = { success: true, data: { balance: 500000, totalTopUp: 500000, totalRefunded: 0, totalSpent: 0, recentTransactions: [] } };
  await walletApi.getMyWallet();
  assert.equal(calls.at(-1).method, 'get');
  assert.equal(calls.at(-1).args[0], '/api/v1/wallet/me');
  response = { success: true, data: { items: [] } };
  await walletApi.getMyWalletTransactions({ page: 0, size: 10 });
  assert.equal(calls.at(-1).method, 'get');
  assert.equal(calls.at(-1).args[0], '/api/v1/wallet/me/transactions');
  response = { success: true, data: { paymentUrl: 'https://sandbox.vnpayment.vn/test' } };
  await walletApi.createTopUpVnPayUrl({ amount: 200000 });
  assert.equal(calls.at(-1).method, 'post');
  assert.equal(calls.at(-1).args[0], '/api/v1/wallet/me/top-up/vnpay');
  assert.deepEqual(calls.at(-1).args[1], { amount: 200000 });
  console.log('PASS: DTO adaptation, request paths/payloads, room categories, room media upload, guest self-service, guest wallet, auto-assign, no-show, deposit, refund, guest history and VNPAY callback.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
