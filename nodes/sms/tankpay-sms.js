const axios = require('axios');

module.exports = function (RED) {
	function EmailNode(config) {
		RED.nodes.createNode(this, config);
		const node = this;

		const smsConfig = RED.nodes.getNode(config.smsConfig);

		const BASE_URL = smsConfig.url.replace('http://', '').replace('https://', '');
		const API_KEY = smsConfig.key;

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
				const endpoint = `https://${BASE_URL}/sms/2/text/advanced`;
				const messages = payload

				node.warn(endpoint)
				node.warn(messages)

				const response = await axios.post(endpoint, messages, {
					headers: {
						Authorization: `App ${API_KEY}`,
						"Content-Type": "application/json",
						Accept: "application/json",
					}
				});

				msg.payload = response;

				safeStatus({ fill: "green", shape: "dot", text: "Enviado" });
				node.send([msg, null]);
			} catch (err) {
				node.warn("ERROR: " + JSON.stringify(err));
				safeStatus({ fill: "red", shape: "dot", text: "Erro ao enviar" });
				const error = `Erro ao enviar SMS: ${err.message}`;
				node.error(error, msg);
				node.send([null, { error }]);
			}
		});

		node.on("close", (done) => {
			done();
		});
	}

	RED.nodes.registerType("tankpay-sms", EmailNode);
};