module.exports = function(RED) {
    function TankpaySMSConfigNode(config) {
        RED.nodes.createNode(this, config);
				this.name = config.name;
				this.url = config.url;
				this.key = config.key;
    }

    RED.nodes.registerType("tankpay-sms-config", TankpaySMSConfigNode);
};