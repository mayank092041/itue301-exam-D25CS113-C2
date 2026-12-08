const EventEmitter = require('events');

class ParcelEmitter extends EventEmitter {}

const parcelEmitter = new ParcelEmitter();

module.exports = parcelEmitter;