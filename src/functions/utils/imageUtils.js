module.exports = (client) => {
    client.imageUtils = {
        testImageUrl: (url) => {
            return /\.(jpg|jpeg|png|webp|avif|gif|svg)$/.test(url);
        }
    }
};