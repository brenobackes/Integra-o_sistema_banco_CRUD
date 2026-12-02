from flask import Flask, request, jsonify
from flask_cors import CORS
from conexao import conectar

app = Flask(__name__)
CORS(app)   # Libera o acesso do frontend HTML/JS

# [R] READ - Listar todos os itens cadastrados
@app.route("/itens", methods=["GET"])
def listar_itens():
    conn = conectar()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM itens ORDER BY Id_Itens DESC")
    lista = cursor.fetchall()

    cursor.close()
    conn.close()

    return jsonify(lista), 200

# [C] CREATE - Cadastrar um novo item perdido
@app.route("/itens", methods=["POST"])
def criar_item():
    dados = request.get_json()

    if not dados.get("Titulo") or not dados.get("Local_Encontrado") or not dados.get("Data_Encontro"):
        return jsonify({"erro": "Título, local e data são obrigatórios"}), 400
    
    conn = conectar()
    cursor = conn.cursor() 

    sql = """
        INSERT INTO itens (Titulo, Descrição, Local_Encontrado, Data_Encontro) 
        VALUES (%s, %s, %s, %s)
    """
    valores = (
        dados["Titulo"],
        dados.get("Descrição", ""),
        dados["Local_Encontrado"],
        dados["Data_Encontro"]
    )

    cursor.execute(sql, valores)
    conn.commit() # Confirma a gravação no banco!

    novo_id = cursor.lastrowid
    cursor.close()
    conn.close()
    return jsonify({"mensagem": "Item cadastrado!", "id": novo_id}), 201

@app.route("/itens/<int:id>/devolver", methods=["PUT"])
def devolver_item(id):
    dados = request.get_json()
    retirado_por = dados.get("retirado_por")

    if not retirado_por:
        return jsonify({"erro": "Informe o nome de quem retirou o item"}), 400

    conn = conectar()
    cursor = conn.cursor()

    sql = """
        UPDATE itens
        SET status = 'Devolvido', retirado_por = %s
        WHERE Id_Itens = %s
    """
    cursor.execute(sql, (retirado_por, id))
    conn.commit()

    linhas_afetadas = cursor.rowcount
    cursor.close()
    conn.close()

    if linhas_afetadas == 0:
        return jsonify({"erro": "Item não encontrado"}), 404
    
    return jsonify({"mensagem": "Devolução registrada com sucesso!"}), 200

@app.route("/itens/<int:id>", methods=["DELETE"])
def deletar_item(id):
    conn = conectar()
    cursor = conn.cursor()

    sql = "DELETE FROM itens WHERE id = %s"
    cursor.execute(sql, (id,))
    conn.commit()

    linhas_afetadas = cursor.rowcount
    cursor.close()
    conn.close()

    if linhas_afetadas == 0:
        return jsonify({"erro": "Item não encontrado"}), 404
    
    return jsonify({"mensagem": "Item removido do sistema."}), 200

if __name__ == "__main__":
    app.run(debug=True, port=5000)