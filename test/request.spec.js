'use strict';

var assert = require('assert');
var Iamport = require('..');

describe('request construction', function() {
  it('encodes both path parameters and keeps query fields separate', function() {
    var client = Iamport();
    client.payment._makeRequest = function(method, url) {
      assert.strictEqual(method, 'GET');
      assert.strictEqual(url, client._host + '/payments/findAll/order%2F1/status%3F?page=2');
      return Promise.resolve();
    };
    return client.payment.getAllByMerchant({ merchant_uid: 'order/1', payment_status: 'status?', page: 2 });
  });

  it('rejects invalid required and optional segments before dispatch', function() {
    var client = Iamport();
    var calls = [
      client.payment.getByImpUid({ imp_uid: '' }),
      client.payment.getByImpUid({ imp_uid: '.' }),
      client.payment.getAllByMerchant({ merchant_uid: 'order.1', payment_status: '..' })
    ];
    return Promise.all(calls.map(function(call) {
      return call.then(function() { assert.fail('Expected rejection'); }, function(error) {
        assert.strictEqual(error.message, 'Invalid path segment');
      });
    }));
  });

  it('omits an empty optional status from the path and query', function() {
    var client = Iamport();
    client.payment._makeRequest = function(method, url) {
      assert.strictEqual(url, client._host + '/payments/findAll/order?page=2');
      return Promise.resolve();
    };
    return client.payment.getAllByMerchant({ merchant_uid: 'order', payment_status: '', page: 2 });
  });

});
