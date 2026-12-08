
const EventEmitter = require('events');

// Custom EventEmitter class
class ParcelEmitter extends EventEmitter {}

const parcelEmitter = new ParcelEmitter();

module.exports = parcelEmitter;
