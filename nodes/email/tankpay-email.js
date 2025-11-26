const {Resend} = require('resend');

module.exports = function (RED) {
  function EmailNode(config) {
    RED.nodes.createNode(this, config);
    const node = this;
		
		const resend = new Resend(config.key);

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
				
				const {data, error} = await resend.emails.send(payload);
				if (error) throw new Error(error);

				msg.payload = {
					send_id: data.id
				}

				//node.warn(JSON.stringify(payload));
				safeStatus({ fill: "green", shape: "dot", text: "Enviado" });
        node.send([msg, null]);
      } catch (err) {
				node.warn("ERROR: " + JSON.stringify(err));
				safeStatus({ fill: "red", shape: "dot", text: "Erro ao enviar" });
        const error = `Erro ao enviar e-mail: ${err.message}`;
        node.error(error, msg);
        node.send([null, { error }]);
      }
    });

    node.on("close", (done) => {
      done();
    });
  }

  RED.nodes.registerType("tankpay-email", EmailNode);
};