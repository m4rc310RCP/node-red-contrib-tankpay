# node-red-contrib-mls-websocket

Um conjunto de nós Node-RED para conectar a servidores WebSocket, com suporte a:

- Configuração centralizada (config-node)
- Reconexão automática com backoff exponencial
- Reaproveitamento de lógica WS entre múltiplos nós
- Nós incluídos:
  - **mls-ws**: nó principal de conexão WebSocket
  - **mls-ws-ping**: nó que envia pings periódicos usando a mesma configuração

---

## Instalação

Via Node-RED:

```bash
cd ~/.node-red
npm install /caminho/para/node-red-contrib-mls-websocket