var TAX_BASE_KEY = 'baseTax';
var TAX_BASE_ALIASES = ['base_iva', 'base_tax', 'baseIva'];
var FORBIDDEN_KEYS = ['__proto__', 'constructor', 'prototype'];

function hasOwnValue(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key) &&
        object[key] !== undefined && object[key] !== null;
}

function copyOwnKeys(receiver) {
    return Object.keys(receiver).reduce(function (copy, key) {
        if (FORBIDDEN_KEYS.indexOf(key) === -1) {
            copy[key] = receiver[key];
        }
        return copy;
    }, {});
}

function normalizeReceiver(receiver) {
    if (!receiver || typeof receiver !== 'object' || Array.isArray(receiver)) {
        return receiver;
    }
    var normalized = copyOwnKeys(receiver);
    if (!hasOwnValue(normalized, TAX_BASE_KEY)) {
        var alias = TAX_BASE_ALIASES.find(function (key) { return hasOwnValue(normalized, key); });
        if (alias) {
            normalized[TAX_BASE_KEY] = normalized[alias];
        }
    }
    TAX_BASE_ALIASES.forEach(function (key) { delete normalized[key]; });
    return normalized;
}

function decodeSplitReceivers(splitReceivers) {
    if (typeof splitReceivers !== 'string') {
        return splitReceivers;
    }
    try {
        return JSON.parse(splitReceivers);
    } catch (e) {
        return splitReceivers;
    }
}

function parseSplitReceivers(splitReceivers) {
    if (splitReceivers === undefined || splitReceivers === null) {
        return undefined;
    }
    var decoded = decodeSplitReceivers(splitReceivers);
    return Array.isArray(decoded) ? decoded.map(normalizeReceiver) : decoded;
}

module.exports = {
    parseSplitReceivers: parseSplitReceivers
};
