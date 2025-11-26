module.exports = function(RED) {
    function TankpayTelegramConfigNode(config) {
        RED.nodes.createNode(this, config);
				this.name = config.name;
				this.token = config.token;
				this.chatid = config.chatid;
    }

    RED.nodes.registerType("tankpay-telegram-config", TankpayTelegramConfigNode);
};