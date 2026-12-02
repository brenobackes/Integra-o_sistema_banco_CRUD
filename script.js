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

            const botaoAcao = item.Status === "Disponivel"
                ? `<button onclick="devolverItem(${item.Id_Itens})">Devolver</button>`
                : `<span>Retirado por: <b>${item.Retirado_Por}</b></span>`;

            tr.innerHTML = `
                <td>${item.Id_Itens}</td>
                <td>${item.Titulo}</td>
                <td>${item.Descrição || "-"}</td>
                <td>${item.Local_Encontrado}</td>
                <td>${item.Data_Encontro}</td>
                <td>${item.Status}</td>
                <td>
                    ${botaoAcao}
                        <button onclick="deletarItem(${item.Id_Itens})" style="background:#b91c1c;">Excluir</button>
                </td>
            `;
            tabela.appendChild(tr);
        });
    } catch (erro) {
        console.error("Erro ao conectar com a API python :", erro);
    }
}

async function cadastrarItem(evento) {
    evento.preventDefault(); // Impede o carregamento da página
    
    const novoItem = {
        Titulo: document.getElementById("Titulo").value,
        Descrição: document.getElementById("Descrição").value,
        Local_Encontrado: document.getElementById("Local_Encontrado").value,
        Data_Encontro: document.getElementById("Data_Encontro").value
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

async function devolverItem(Id_Itens) {
    const nomePessoa = prompt("Digite o nome de quem está retirando o item:");
    if (!nomePessoa) return;

    const resposta = await fetch(`${API_URL}/${Id_Itens}/devolver`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Retirado_Por: nomePessoa })
    });

    if (resposta.ok) {
        carregarItens();
    } else {
        alert("Erro ao registrar devolução.");
    }
}

async function deletarItem(Id_Itens) {
    if (!confirm("Tem certeza que deseja excluir este registro?")) return;

    const resposta = await fetch(`${API_URL}/${Id_Itens}`, {
        method: "DELETE"
    });

    if (resposta.ok) {
        carregarItens();
    } else {
        alert("Erro ao excluir item.");
    }
}