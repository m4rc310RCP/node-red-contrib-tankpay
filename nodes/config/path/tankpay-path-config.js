module.exports = function(RED) {
    function TankpayPathConfigNode(config) {
        RED.nodes.createNode(this, config);
				this.name = config.name;
				this.path = config.path;
				this.method = config.method;
    }

    RED.nodes.registerType("tankpay-path-config", TankpayPathConfigNode);
};