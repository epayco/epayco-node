var EXTRA_KEYS = ['extra1', 'extra2', 'extra3', 'extra4', 'extra5', 'extra6', 'extra7', 'extra8', 'extra9', 'extra10'];

function buildExtras(options) {
    var extras = {};
    EXTRA_KEYS.forEach(function (key) {
        if (options[key] !== undefined && options[key] !== null) {
            extras[key] = options[key];
        }
    });
    return extras;
}

module.exports = {
    EXTRA_KEYS: EXTRA_KEYS,
    buildExtras: buildExtras
};
