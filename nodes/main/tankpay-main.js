const axios = require("axios");
const { sanitizeCpfCnpj, calculateToken } = require("../../lib/tankpay-utils");

module.exports = function (RED) {
	function TankPayNode(config) {
		RED.nodes.createNode(this, config);
		const node = this;
		this.name = config.name;
		this.isReqAuth = config.isReqAuth;
		this.pathName = config.pathName

		const confServer = RED.nodes.getNode(config.server);
		const confPath = RED.nodes.getNode(config.path);
		const confAuth = RED.nodes.getNode(config.auth);

		function safeStatus(status) {
			try {
				node.status(status);
			} catch (err) {
				node.warn("Erro ao atualizar status: " + err.message);
			}
		}

		node.on("input", async (msg) => {
			try {
				safeStatus({ fill: "yellow", shape: "dot", text: "aguarde..." });

				let payload = typeof msg.payload === "string" ? msg.payload : JSON.stringify(msg.payload);
				const version = confServer.version.replace('/', '');
				const url = `${confServer.host.trim().replace(/\/$/, "")}`;

				let bearerToken;
				if (this.isReqAuth) {
					const secret = confServer.jwtSecret;
					const cpfCnpj = sanitizeCpfCnpj(confAuth.cpfCnpj);
					const codeCompany = confAuth.codeCompany

					let payload_ = { nr_cpfclient: cpfCnpj };
					if (confAuth.isBranch){
						payload_ = { nr_cpfclient: cpfCnpj, cd_posto: codeCompany}; 
					}

					const token = calculateToken(payload_, secret, {
						expiresIn: "365d",
					})
					bearerToken = `Bearer ${token}`
				}

				const path = confPath.path.replace(/^\/+|\/+$/g, '');
				const method = confPath.method.toUpperCase();

				let uri = `${url}/${version}/${path}`;
				
				payload = JSON.parse(payload);
				uri = uri.replace(/\{(\w+)\}/g, (match, key) => {
					return payload[key] ?? match;
				});

				const config = {
					url: uri,
					method,
					headers: {
						Authorization: bearerToken,
						"Content-Type": "application/json"
					}
				};

				// Se for GET, coloca os dados em `params`
				if (method.toUpperCase() === "GET" && payload) {
					config.params = payload;
				} else {
					config.data = payload;
				}


				// const response = await axios({
				// 	url: uri,
				// 	method,
				// 	headers: {
				// 		Authorization: bearerToken,
				// 		"Content-Type": "application/json"
				// 	},
				// 	data: payload
				// });

				const response = await axios(config);


				msg.payload = response.data;

				safeStatus({ fill: "green", shape: "dot", text: "OK" });

				node.send([msg, null]);
			} catch (error) {
				payload = {};
				if (axios.isAxiosError(error)) {
					payload.message = error.message;
					if (error.response) {
						payload.status =  error.response.status;
						payload.headers = error.response.headers;
						payload.data = error.response.data;
					} else if (error.request) {
						payload.message = `Request feita, mas sem resposta: ${error.request}`;
					} else {
						payload.message = `Erro ao configurar requisição: ${error.message}`;
					}
				} else {
					payload.message =  `Erro desconhecido: ${error}`;
				}

				msg.payload = payload;
				safeStatus({ fill: "red", shape: "dot", text: "Erro" });
				node.send([null, msg]);
			}
		});
	}

	RED.nodes.registerType("tankpay-main", TankPayNode);
}