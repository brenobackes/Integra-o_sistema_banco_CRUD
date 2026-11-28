// Endereço da API python (flask)
const API_URL = "http://localhost:5000/itens";

// Ao carregar a página, buscar os itens e configura o formulário
document.addEventListener("DOMContentLoaded", () => {
    carregarItens();
    document.getElementById("form-cadastro").addEventListener("submit", cadastrarItem);
});

async function carregarItens() {
    try {
        const resposta = await fetch(API_URL); // GET é o método padrão do fetch
        const itens = await resposta.json();

        const tabela = document.getElementById("tabela-itens");
        tabela.innerHTML = ""; // Limpa a tabela antes de redesenhar

        itens.forEach(item => {
            const tr = document.createElement("tr");

            const botaoAcao = item.status === "Disponivel"
                ? '<button onclick="devolverItem(${item.id})">Devolver</button>'
                : '<span>Retirado por: <b>${item.retirado_por}</b></span>';

            tr.innerHTML = `
                <td>${item.id}</td>
                <td>${item.nome}</td>
                <td>${item.descricao} || "-"</td>
                <td>${item.local_encontrado}</td>
                <td>${item.data_encontro}</td>
                <td>${item.status}</td>
                <td>
                    ${botaoAcao}
                    <button onclick="deletarItem(${item.id})"style="background:#b91c1c;">Excluir</button>
                </td>
            `;
            tabela.appendChild(tr);
        });
    } catch (erro) {
        console.error("Erro ao conectar com a API python :", erro);
    }
}

async function cadastrarItem(event) {
    event.preventDefault(); // Impede o carregamento da página

    const novoItem = {
        titulo: document.getElementById("Titulo").value,
        descricao: document.getElementById("Descrição").value,
        local_encontrado: document.getElementById("Local_Encontrado").value,
        data_encontro: document.getElementById("Data_Encontro").value
    };

    const resposta = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoItem) // Converte objeto JS para texto JSON
    });

    if (resposta.ok) {
        document.getElementById("form-cadastro").reset();
        carregarItens(); // Atualiza a lista na tela
    } else {
        const erro = await resposta.json();
        alert("Erro ao cadastrar: " + erro.erro);
    }
}

async function devolverItem(id) {
    const nomePessoa = prompt("Digite o nome de quem está retirando o item:");
    if (!nomePessoa) {

    const resposta = await fetch(`${API_URL}/${id}/devolver`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ retirado_por: nomePessoa })
    });

    if (resposta.ok) {
        carregarItens();
    } else {
        alert("Erro ao registrar devolução.");
    }
}}

async function deletarItem(id) {
    if (!confirm("Tem certeza que deseja excluir este registro?")) return;

    const resposta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (resposta.ok) {
        carregarItens();
    } else {
        alert("Erro ao excluir item.");
    }
}