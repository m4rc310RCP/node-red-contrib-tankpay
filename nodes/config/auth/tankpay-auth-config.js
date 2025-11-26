module.exports = function(RED) {
    function TankpayAuthConfigNode(config) {
        RED.nodes.createNode(this, config);
				this.name = config.name;
        this.cpfCnpj = config.cpfCnpj;
				this.password = config.password;
				this.isBranch = config.isBranch;
				this.codeCompany = config.codeCompany;
    }

    RED.nodes.registerType("tankpay-auth-config", TankpayAuthConfigNode);
};