import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const dadosTreinamento = [
  { tipo: 'bug_visual', modulo: 'menu', ambiente: 'desenvolvimento', bloqueante: 'nao', usuarios: 1, frequencia: 'raro', contorno: 'sim', sensivel: 'nao', prioridade: 'Baixa' },
  { tipo: 'bug_visual', modulo: 'cadastro', ambiente: 'homologacao', bloqueante: 'nao', usuarios: 3, frequencia: 'as_vezes', contorno: 'sim', sensivel: 'nao', prioridade: 'Baixa' },
  { tipo: 'melhoria', modulo: 'filtro', ambiente: 'producao', bloqueante: 'nao', usuarios: 5, frequencia: 'as_vezes', contorno: 'sim', sensivel: 'nao', prioridade: 'Baixa' },
  { tipo: 'validacao', modulo: 'cadastro', ambiente: 'producao', bloqueante: 'nao', usuarios: 8, frequencia: 'frequente', contorno: 'sim', sensivel: 'nao', prioridade: 'Média' },
  { tipo: 'performance', modulo: 'relatorio', ambiente: 'producao', bloqueante: 'nao', usuarios: 18, frequencia: 'frequente', contorno: 'sim', sensivel: 'nao', prioridade: 'Média' },
  { tipo: 'bug_funcional', modulo: 'pedidos', ambiente: 'producao', bloqueante: 'sim', usuarios: 12, frequencia: 'as_vezes', contorno: 'sim', sensivel: 'nao', prioridade: 'Média' },
  { tipo: 'erro_sistema', modulo: 'login', ambiente: 'producao', bloqueante: 'sim', usuarios: 30, frequencia: 'frequente', contorno: 'nao', sensivel: 'nao', prioridade: 'Alta' },
  { tipo: 'erro_sistema', modulo: 'pagamento', ambiente: 'producao', bloqueante: 'sim', usuarios: 50, frequencia: 'frequente', contorno: 'nao', sensivel: 'sim', prioridade: 'Alta' },
  { tipo: 'seguranca', modulo: 'usuarios', ambiente: 'producao', bloqueante: 'nao', usuarios: 10, frequencia: 'as_vezes', contorno: 'nao', sensivel: 'sim', prioridade: 'Alta' },
  { tipo: 'bug_visual', modulo: 'relatorio', ambiente: 'producao', bloqueante: 'nao', usuarios: 25, frequencia: 'frequente', contorno: 'sim', sensivel: 'nao', prioridade: 'Média' },
  { tipo: 'validacao', modulo: 'pagamento', ambiente: 'producao', bloqueante: 'sim', usuarios: 15, frequencia: 'frequente', contorno: 'nao', sensivel: 'sim', prioridade: 'Alta' },
  { tipo: 'performance', modulo: 'dashboard', ambiente: 'homologacao', bloqueante: 'nao', usuarios: 6, frequencia: 'as_vezes', contorno: 'sim', sensivel: 'nao', prioridade: 'Baixa' },
  { tipo: 'erro_sistema', modulo: 'relatorio', ambiente: 'homologacao', bloqueante: 'sim', usuarios: 5, frequencia: 'raro', contorno: 'sim', sensivel: 'nao', prioridade: 'Média' },
  { tipo: 'bug_funcional', modulo: 'estoque', ambiente: 'producao', bloqueante: 'nao', usuarios: 14, frequencia: 'frequente', contorno: 'nao', sensivel: 'nao', prioridade: 'Média' },
  { tipo: 'seguranca', modulo: 'login', ambiente: 'producao', bloqueante: 'sim', usuarios: 20, frequencia: 'frequente', contorno: 'nao', sensivel: 'sim', prioridade: 'Alta' }
];

const labels = {
  tipo: {
    bug_visual: 'Bug visual', erro_sistema: 'Erro de sistema', melhoria: 'Melhoria', validacao: 'Erro de validação',
    performance: 'Performance', bug_funcional: 'Bug funcional', seguranca: 'Segurança'
  },
  modulo: {
    login: 'Login', cadastro: 'Cadastro', menu: 'Menu', relatorio: 'Relatório', filtro: 'Filtro', pedidos: 'Pedidos',
    pagamento: 'Pagamento', usuarios: 'Usuários', dashboard: 'Dashboard', estoque: 'Estoque'
  },
  ambiente: { producao: 'Produção', homologacao: 'Homologação', desenvolvimento: 'Desenvolvimento' },
  frequencia: { raro: 'Raro', as_vezes: 'Às vezes', frequente: 'Frequente' },
  simnao: { sim: 'Sim', nao: 'Não' }
};

function calcularScore(chamado) {
  let score = 0;
  const passos = [];

  const soma = (valor, motivo) => {
    score += valor;
    passos.push({ valor, motivo, total: score });
  };

  const pesoTipo = {
    bug_visual: 1,
    melhoria: 1,
    performance: 2,
    validacao: 2,
    bug_funcional: 3,
    erro_sistema: 4,
    seguranca: 5
  };
  soma(pesoTipo[chamado.tipo], `Tipo do chamado: ${labels.tipo[chamado.tipo]}`);

  if (chamado.ambiente === 'producao') soma(3, 'O problema ocorre em produção');
  else if (chamado.ambiente === 'homologacao') soma(1, 'O problema ocorre em homologação');
  else soma(0, 'O problema ocorre apenas em desenvolvimento');

  if (chamado.bloqueante === 'sim') soma(4, 'O chamado bloqueia o uso do sistema');
  else soma(0, 'O chamado não bloqueia totalmente o uso');

  if (chamado.usuarios >= 30) soma(4, 'Afeta 30 ou mais usuários');
  else if (chamado.usuarios >= 10) soma(3, 'Afeta entre 10 e 29 usuários');
  else if (chamado.usuarios >= 5) soma(2, 'Afeta entre 5 e 9 usuários');
  else soma(1, 'Afeta poucos usuários');

  if (chamado.frequencia === 'frequente') soma(3, 'O problema acontece com frequência');
  else if (chamado.frequencia === 'as_vezes') soma(1, 'O problema acontece às vezes');
  else soma(0, 'O problema é raro');

  if (chamado.contorno === 'nao') soma(3, 'Não existe solução alternativa');
  else soma(0, 'Existe solução alternativa');

  if (chamado.sensivel === 'sim') soma(4, 'Envolve dados sensíveis ou valores financeiros');
  else soma(0, 'Não envolve dados sensíveis ou financeiros');

  return { score, passos };
}

function classificar(chamado) {
  const { score, passos } = calcularScore(chamado);
  let prioridade;
  let regra;

  if (score >= 15) {
    prioridade = 'Alta';
    regra = 'Score igual ou maior que 15';
  } else if (score >= 8) {
    prioridade = 'Média';
    regra = 'Score entre 8 e 14';
  } else {
    prioridade = 'Baixa';
    regra = 'Score menor que 8';
  }

  return { prioridade, score, regra, passos };
}

function avaliarModelo() {
  let acertos = 0;
  const matriz = {
    Baixa: { Baixa: 0, Média: 0, Alta: 0 },
    Média: { Baixa: 0, Média: 0, Alta: 0 },
    Alta: { Baixa: 0, Média: 0, Alta: 0 }
  };

  dadosTreinamento.forEach((item) => {
    const previsto = classificar(item).prioridade;
    if (previsto === item.prioridade) acertos++;
    matriz[item.prioridade][previsto]++;
  });

  return {
    acuracia: ((acertos / dadosTreinamento.length) * 100).toFixed(1),
    acertos,
    total: dadosTreinamento.length,
    matriz
  };
}

function SelectField({ label, value, onChange, options, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

function App() {
  const [form, setForm] = useState({
    tipo: '', modulo: '', ambiente: '', bloqueante: '', usuarios: '',
    frequencia: '', contorno: '', sensivel: ''
  });
  const [resultado, setResultado] = useState(null);
  const [mostrarTreinamento, setMostrarTreinamento] = useState(false);
  const avaliacao = useMemo(() => avaliarModelo(), []);

  const update = (campo, valor) => setForm((prev) => ({ ...prev, [campo]: campo === 'usuarios' ? Number(valor) : valor }));

  function executarClassificacao(e) {
    e.preventDefault();
    setResultado(classificar(form));
  }

  const badgeClass = resultado ? resultado.prioridade.toLowerCase().replace('é', 'e') : '';

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="tag">Inteligência Artificial I - M3</p>
          <p className="tag">Alunos: Leonardo Baronio e Gabriel Mafra</p>
          <h1>Classificador de Prioridade de Chamados</h1>
          <p>
            Aplicação em React que simula uma Árvore de Decisão para classificar chamados de suporte como baixa, média ou alta prioridade.
          </p>
        </div>
        <div className="heroCard">
          <strong>Algoritmo</strong>
          <span>Árvore de Decisão</span>
          <strong>Categoria</strong>
          <span>Aprendizado Supervisionado</span>
        </div>
      </section>

      <section className="grid">
        <form className="card form" onSubmit={executarClassificacao}>
          <h2>Novo chamado</h2>
          <p className="muted">Preencha as características do chamado para o modelo estimar a prioridade.</p>

          <SelectField label="Tipo do chamado" value={form.tipo} onChange={(v) => update('tipo', v)} options={Object.entries(labels.tipo).map(([value, label]) => ({ value, label }))} placeholder="Selecione o tipo do chamado..." />
          <SelectField label="Módulo afetado" value={form.modulo} onChange={(v) => update('modulo', v)} options={Object.entries(labels.modulo).map(([value, label]) => ({ value, label }))} placeholder="Selecione o módulo afetado..." />
          <SelectField label="Ambiente" value={form.ambiente} onChange={(v) => update('ambiente', v)} options={Object.entries(labels.ambiente).map(([value, label]) => ({ value, label }))} placeholder="Selecione o ambiente..." />
          <SelectField label="Bloqueia o uso?" value={form.bloqueante} onChange={(v) => update('bloqueante', v)} options={[{ value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' }]} placeholder="Selecione..." />

          <label className="field">
            <span>Usuários afetados</span>
            <input type="number" min="1" placeholder="Ex: 10" value={form.usuarios} onChange={(e) => update('usuarios', e.target.value)} />
          </label>

          <SelectField label="Frequência" value={form.frequencia} onChange={(v) => update('frequencia', v)} options={Object.entries(labels.frequencia).map(([value, label]) => ({ value, label }))} placeholder="Selecione a frequência..." />
          <SelectField label="Existe solução alternativa?" value={form.contorno} onChange={(v) => update('contorno', v)} options={[{ value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' }]} placeholder="Selecione..." />
          <SelectField label="Envolve dados sensíveis ou valores financeiros?" value={form.sensivel} onChange={(v) => update('sensivel', v)} options={[{ value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' }]} placeholder="Selecione..." />

          <button type="submit">Classificar prioridade</button>
        </form>

        <section className="card result">
          <h2>Resultado</h2>
          {!resultado && <p className="muted">Clique em classificar para visualizar a previsão do modelo.</p>}

          {resultado && (
            <>
              <div className="scoreBox">
                <div className="scoreValue">
                  <div className="scoreNumber">{resultado.score}</div>
                  <div className="scoreLabel">pontos</div>
                </div>
                <div className="scoreDetails">
                  <div className={`priority ${badgeClass}`}>{resultado.prioridade}</div>
                  <p className="scoreRule">{resultado.regra}</p>
                </div>
              </div>
              
              <h3>Caminho da decisão</h3>
              <ol className="steps">
                {resultado.passos.map((passo, index) => (
                  <li key={index}>
                    <span>{passo.motivo}</span>
                    <strong>+{passo.valor} → total {passo.total}</strong>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      </section>

      <section className="card collapsible">
        <div className="collapsibleHeader" onClick={() => setMostrarTreinamento(!mostrarTreinamento)}>
          <h2>Treinamento e Avaliação do Modelo</h2>
          <span className={`toggleIcon ${mostrarTreinamento ? 'open' : ''}`}>▼</span>
        </div>
        
        {mostrarTreinamento && (
          <div className="collapsibleContent">
            <p>
              A base simulada contém {avaliacao.total} chamados. O modelo usa esses exemplos para representar uma árvore de decisão simplificada, atribuindo pesos aos fatores que influenciam a prioridade.
            </p>
            <div className="metrics">
              <div><strong>{avaliacao.acuracia}%</strong><span>Acurácia na base de teste simulada</span></div>
              <div><strong>{avaliacao.acertos}/{avaliacao.total}</strong><span>Previsões corretas</span></div>
              <div><strong>3</strong><span>Classes: baixa, média e alta</span></div>
            </div>

            <h3>Matriz de confusão</h3>
            <div className="matrizExplicacao">
              <p><strong>Como ler a matriz:</strong></p>
              <ul>
                <li><strong>Linha:</strong> Prioridade real do chamado</li>
                <li><strong>Coluna:</strong> Prioridade prevista pelo modelo</li>
                <li><strong>Diagonal verde:</strong> Acertos (real = previsto)</li>
                <li><strong>Células vermelhas:</strong> Erros do modelo</li>
              </ul>
            </div>
            <div className="tableWrapper">
              <table className="confusionMatrix">
                <thead>
                  <tr>
                    <th className="corner">Real ↓ Previsto →</th>
                    <th className="colHeader">Baixa</th>
                    <th className="colHeader">Média</th>
                    <th className="colHeader">Alta</th>
                  </tr>
                </thead>
                <tbody>
                  {['Baixa', 'Média', 'Alta'].map((real, i) => (
                    <tr key={real}>
                      <th className="rowHeader">{real}</th>
                      {['Baixa', 'Média', 'Alta'].map((previsto, j) => {
                        const valor = avaliacao.matriz[real][previsto];
                        const isCorrect = i === j;
                        const isError = valor > 0 && !isCorrect;
                        return (
                          <td key={previsto} className={isCorrect ? 'correct' : (isError ? 'error' : '')}>
                            {valor}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="matrizLegenda">
              <p><strong>Exemplo de leitura:</strong> Se um chamado era realmente "Média" mas o modelo previu "Alta", o número aparece na linha "Média", coluna "Alta".</p>
            </div>
            
            <div className="trainingInfo">
              <h3>Como funciona o Score?</h3>
              <ul>
                <li><strong>Score &lt; 8:</strong> Prioridade Baixa - Problemas menores, impacto limitado</li>
                <li><strong>Score 8-14:</strong> Prioridade Média - Requer atenção moderada</li>
                <li><strong>Score ≥ 15:</strong> Prioridade Alta - Crítico, requer ação imediata</li>
              </ul>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
