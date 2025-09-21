from flask import Flask, request, jsonify
import json
import os
from flask_cors import CORS  # Linha adicionada

app = Flask(__name__)
CORS(app)  # Linha adicionada

# Nome do arquivo de armazenamento de dados
ARQUIVO_DADOS = 'dados_agendamentos.json'

# Função para carregar os dados do arquivo
def carregar_dados():
    if not os.path.exists(ARQUIVO_DADOS) or os.stat(ARQUIVO_DADOS).st_size == 0:
        return []
    with open(ARQUIVO_DADOS, 'r') as f:
        return json.load(f)

# Função para salvar os dados no arquivo
def salvar_dados(dados):
    with open(ARQUIVO_DADOS, 'w') as f:
        json.dump(dados, f, indent=4)

# Rota para agendar uma consulta
@app.route('/agendar', methods=['POST'])
def agendar_consulta():
    dados_agendamento = request.json
    dados = carregar_dados()
    dados.append(dados_agendamento)
    salvar_dados(dados)
    return jsonify({"mensagem": "Agendamento realizado com sucesso!"})

# Rota para consultar agendamentos por CPF
@app.route('/consultar/<cpf>', methods=['GET'])
def consultar_agendamento(cpf):
    dados = carregar_dados()
    agendamentos_encontrados = [ag for ag in dados if ag.get('cpf') == cpf]
    if not agendamentos_encontrados:
        return jsonify({"mensagem": "Nenhum agendamento encontrado para este CPF."}), 404
    return jsonify(agendamentos_encontrados)

# Rota para cancelar um agendamento
@app.route('/cancelar/<cpf>', methods=['DELETE'])
def cancelar_agendamento(cpf):
    dados = carregar_dados()
    agendamentos_restantes = [ag for ag in dados if ag.get('cpf') != cpf]
    if len(agendamentos_restantes) == len(dados):
        return jsonify({"mensagem": "Nenhum agendamento encontrado para cancelamento."}), 404
    salvar_dados(agendamentos_restantes)
    return jsonify({"mensagem": "Agendamento(s) cancelado(s) com sucesso!"})

# Rota para ler arquivos (ex: pedido medico) - Funcionalidade Adicional
@app.route('/ler-arquivos', methods=['POST'])
def ler_arquivos():
    # Esta é uma funcionalidade extra. Para este exemplo, vamos apenas simular a leitura.
    # Em um projeto real, você usaria bibliotecas para processar o arquivo recebido.
    # Por enquanto, vamos retornar uma mensagem de sucesso
    return jsonify({"mensagem": "Arquivo recebido e processado com sucesso!"})


if __name__ == '__main__':
    app.run(debug=True, port=5000)