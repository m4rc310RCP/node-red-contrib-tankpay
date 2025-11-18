module.exports = function(RED) {
    function TankpayAuthConfigNode(config) {
        RED.nodes.createNode(this, config);
				this.name = config.name;
        this.cpfCnpj = config.cpfCnpj;
				this.password = config.password;
    }

    RED.nodes.registerType("tankpay-auth-config", TankpayAuthConfigNode);
};