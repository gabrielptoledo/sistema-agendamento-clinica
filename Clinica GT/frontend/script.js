document.getElementById('form-agendamento').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome = document.getElementById('nome').value;
    const cpf = document.getElementById('cpf').value;
    const especialidade = document.getElementById('especialidade').value;
    const profissional = document.getElementById('profissional').value;
    const data = document.getElementById('data').value;
    const arquivo = document.getElementById('arquivo').files[0];

    const dados = { nome, cpf, especialidade, profissional, data };

    // Envia o agendamento
    const agendar = await fetch('http://127.0.0.1:5000/agendar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dados)
    });

    if (agendar.ok) {
        document.getElementById('status-agendamento').textContent = 'Agendamento realizado com sucesso!';
        document.getElementById('status-agendamento').style.color = 'green';
    } else {
        document.getElementById('status-agendamento').textContent = 'Erro ao agendar. Tente novamente.';
        document.getElementById('status-agendamento').style.color = 'red';
    }

    // Se houver arquivo, envia o arquivo
    if (arquivo) {
        const formData = new FormData();
        formData.append('arquivo', arquivo);

        const lerArquivo = await fetch('http://127.0.0.1:5000/ler-arquivos', {
            method: 'POST',
            body: formData
        });
        
        if (lerArquivo.ok) {
            console.log('Arquivo enviado com sucesso!');
        } else {
            console.log('Erro ao enviar o arquivo.');
        }
    }
});

document.getElementById('form-consulta').addEventListener('submit', async (e) => {
    e.preventDefault();

    const cpf = document.getElementById('cpf-consulta').value;
    const resultadoDiv = document.getElementById('resultado-consulta');
    resultadoDiv.innerHTML = ''; // Limpa resultados anteriores

    const consulta = await fetch(`http://127.0.0.1:5000/consultar/${cpf}`);
    const dados = await consulta.json();

    if (consulta.ok) {
        dados.forEach(agendamento => {
            const agendamentoDiv = document.createElement('div');
            agendamentoDiv.innerHTML = `
                <p>Nome: ${agendamento.nome}</p>
                <p>Especialidade: ${agendamento.especialidade}</p>
                <p>Profissional: ${agendamento.profissional}</p>
                <p>Data: ${agendamento.data}</p>
                <button class="cancelar-btn" data-cpf="${agendamento.cpf}">Cancelar Agendamento</button>
            `;
            resultadoDiv.appendChild(agendamentoDiv);
        });
    } else {
        resultadoDiv.textContent = dados.mensagem;
        resultadoDiv.style.color = 'red';
    }
});

document.getElementById('resultado-consulta').addEventListener('click', async (e) => {
    if (e.target.classList.contains('cancelar-btn')) {
        const cpf = e.target.dataset.cpf;
        
        const cancelar = await fetch(`http://127.0.0.1:5000/cancelar/${cpf}`, {
            method: 'DELETE'
        });

        const statusDiv = document.getElementById('status-agendamento');
        if (cancelar.ok) {
            statusDiv.textContent = 'Agendamento cancelado com sucesso!';
            statusDiv.style.color = 'green';
            document.getElementById('form-consulta').dispatchEvent(new Event('submit')); // Recarrega a consulta
        } else {
            const dados = await cancelar.json();
            statusDiv.textContent = dados.mensagem;
            statusDiv.style.color = 'red';
        }
    }
});