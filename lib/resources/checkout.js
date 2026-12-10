/**
 * Module dependencies
 */
var util = require('util');
var Resource = require('./');

/**
 * Expose constructor
 */
module.exports = checkout;

/**
 * Checkout constructor
 */
function checkout(epayco) {
    Resource.call(this, epayco);
}

util.inherits(checkout, Resource);

/**
 * Create a checkout session
 * @param {Object} payment_info
 * @api public
 */
checkout.prototype.create = function(payment_info) {
    return this.request('post', '/payment/session/create', payment_info, false, false, true, true, true);
};
