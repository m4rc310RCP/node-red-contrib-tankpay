const axios = require('axios');

module.exports = function (RED) {
	function EmailNode(config) {
		RED.nodes.createNode(this, config);
		const node = this;

		const telegramConfig = RED.nodes.getNode(config.telegram);

		const TOKEN = telegramConfig.token
		const CHAT_ID = telegramConfig.chatid
		const API = `https://api.telegram.org/bot${TOKEN}`;

		function safeStatus(status) {
			try {
				node.status(status);
			} catch (err) {
				node.warn("Erro ao atualizar status: " + err.message);
			}
		}

		node.on("input", async (msg) => {
			try {
				safeStatus({ fill: "yellow", shape: "dot", text: "enviando..." });

				let payload = typeof msg.payload === "string" ? msg.payload : JSON.stringify(msg.payload);
				payload = JSON.parse(payload);

				const chat_id = payload.chat_id || CHAT_ID;
				const text = payload.text;

				const response = await axios.post(`${API}/sendMessage`, {
					chat_id, text
				})

				msg.payload = response;

				safeStatus({ fill: "green", shape: "dot", text: "Enviado" });
				node.send([msg, null]);
			} catch (err) {
				node.warn("ERROR: " + JSON.stringify(err));
				safeStatus({ fill: "red", shape: "dot", text: "Erro ao enviar" });
				const error = `Erro ao enviar Telegram: ${err.message}`;
				node.error(error, msg);
				node.send([null, { error }]);
			}
		});

		node.on("close", (done) => {
			done();
		});
	}

	RED.nodes.registerType("tankpay-telegram", EmailNode);
};