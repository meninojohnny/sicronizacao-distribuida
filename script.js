let servidorCriado = false;
let clienteCount = 0;

function criarServidor() {
    if (servidorCriado) {
        alert("Servidor já criado!");
        return;
    }
    servidorCriado = true;
    const div = document.getElementById('servidorInputs');
    div.innerHTML = `
        <div class="input-group">
            <label>Hora Local do Servidor (HH:MM):</label>
            <input type="time" id="horaServidor">
        </div>
    `;
}

function criarCliente() {
    clienteCount++;
    const div = document.getElementById('clientesInputs');
    const clienteDiv = document.createElement('div');
    clienteDiv.className = 'input-group';
    clienteDiv.innerHTML = `
        <h4>Cliente ${clienteCount}</h4>
        <label>Hora Local (HH:MM):</label>
        <input type="time" id="c${clienteCount}_local">
        <label>Hora de Envio (HH:MM):</label>
        <input type="time" id="c${clienteCount}_envio">
    `;
    div.appendChild(clienteDiv);
}

function horaParaMinutos(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
}

function minutosParaHora(minutos) {
    const h = Math.floor(minutos / 60);
    const m = Math.floor(minutos % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function sincronizar() {
    const saidaDiv = document.getElementById('saida');
    saidaDiv.innerHTML = '';

    const horaServidorInput = document.getElementById('horaServidor');
    if (!servidorCriado || !horaServidorInput.value) {
        alert("Preencha a hora do servidor antes de sincronizar!");
        return;
    }

    if (clienteCount === 0) {
        alert("Adicione pelo menos um cliente antes de sincronizar!");
        return;
    }

    const horaServidor = horaParaMinutos(horaServidorInput.value);
    const clientes = [];

    for (let i = 1; i <= clienteCount; i++) {
        const local = document.getElementById(`c${i}_local`).value;
        const envio = document.getElementById(`c${i}_envio`).value;
        if (!local || !envio) {
            alert(`Preencha todos os campos do Cliente ${i}`);
            return;
        }
        clientes.push({
            id: i,
            horaLocal: horaParaMinutos(local),
            horaEnvio: horaParaMinutos(envio)
        });
    }

    const somaEnvio = clientes.reduce((acc, c) => acc + c.horaEnvio, 0);
    const CL = somaEnvio / clientes.length;

    const ajusteServidor = CL - horaServidor;
    clientes.forEach(c => c.ajuste = CL - c.horaEnvio);

    const ordemEnvio = [...clientes].sort((a, b) => a.horaEnvio - b.horaEnvio);

    const cardServidor = document.createElement('div');
    cardServidor.className = 'card servidor';
    cardServidor.innerHTML = `
        <h3>Servidor</h3>
        <p>Hora Local: <span class="highlight">${minutosParaHora(horaServidor)}</span></p>
        <p>Clock Lógico: <span class="highlight">${minutosParaHora(CL)}</span></p>
        <p>Ajuste do clock: <span class="highlight">${ajusteServidor.toFixed(2)} min</span></p>`;
    saidaDiv.appendChild(cardServidor);

    clientes.forEach(c => {
        const cardCliente = document.createElement('div');
        cardCliente.className = 'card cliente';
        cardCliente.innerHTML = `
            <h3>Cliente ${c.id}</h3>
            <p>Hora Local: <span class="highlight">${minutosParaHora(c.horaLocal)}</span></p>
            <p>Hora de Envio: <span class="highlight">${minutosParaHora(c.horaEnvio)}</span></p>
            <p>Ajuste do clock: <span class="highlight">${c.ajuste.toFixed(2)} min</span></p>`;
        saidaDiv.appendChild(cardCliente);
    });

    const cardOrdem = document.createElement('div');
    cardOrdem.className = 'card ordem';
    let ordemHTML = `<h3>Ordem de envio</h3>`;
    ordemEnvio.forEach((c, idx) => {
        ordemHTML += `<p>${idx + 1}º processo a enviar: Cliente ${c.id}</p>`;
    });
    cardOrdem.innerHTML = ordemHTML;
    saidaDiv.appendChild(cardOrdem);
}

function limparTudo() {
    if (confirm("Tem certeza que deseja limpar tudo?")) {
        servidorCriado = false;
        clienteCount = 0;
        document.getElementById('servidorInputs').innerHTML = '';
        document.getElementById('clientesInputs').innerHTML = '';
        document.getElementById('saida').innerHTML = '';
    }
}