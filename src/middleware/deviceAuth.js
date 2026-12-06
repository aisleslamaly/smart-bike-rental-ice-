// deviceAuth: compare the x-device-key header with process.env.DEVICE_KEY,
// respond 401 with { error } if it is missing or wrong, otherwise call next()
function deviceAuth(req, res, next) {
    const deviceKey = req.headers['x-device-key'];
    if (!deviceKey || deviceKey !== process.env.DEVICE_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }      
    next();
}   

module.exports = deviceAuth;


