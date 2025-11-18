module.exports = function(RED) {
    function TankpayServerConfigNode(config) {
        RED.nodes.createNode(this, config);
				this.name = config.name;
				this.host = config.host;
				this.version = config.version;
				this.jwtSecret = config.jwtSecret;
    }
    RED.nodes.registerType("tankpay-server-config", TankpayServerConfigNode);
};