import { useState, useEffect } from "react";

export default function App() {
  const [pagina, setPagina] = useState("criar");
  const [listaNome, setListaNome] = useState("");
  const [historico, setHistorico] = useState([]);
  const [itens, setItens] = useState([]);
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [quantidade, setQuantidade] = useState(1);

  useEffect(() => {
    try {
      const rawHist = localStorage.getItem("historico_listas_v1");
      if (rawHist) setHistorico(JSON.parse(rawHist));
      const rawItens = localStorage.getItem("lista_compras_itens_v1");
      if (rawItens) setItens(JSON.parse(rawItens));
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem("lista_compras_itens_v1", JSON.stringify(itens)); } catch {}
  }, [itens]);

  const adicionarItem = () => {
    if (!nome || !categoria) return;
    setItens(prev => [...prev, { id: Date.now(), nome, categoria, quantidade: Number(quantidade) || 1, preco: "" }]);
    setNome(""); setCategoria(""); setQuantidade(1);
  };

  const atualizarPreco = (id, novoPreco) => {
    setItens(prev => prev.map(item => item.id===id ? { ...item, preco: novoPreco===""?"":Number(novoPreco) } : item));
  };

  const removerItem = (id) => setItens(prev => prev.filter(i=>i.id!==id));
  const atualizarCategoria = (id, cat) => setItens(prev=>prev.map(i=>i.id===id?{...i,categoria:cat}:i));
  const atualizarQuantidade = (id, qtd) => setItens(prev=>prev.map(i=>i.id===id?{...i,quantidade:Number(qtd)||1}:i));

  const salvarListaNoHistorico = () => {
    if (!listaNome) return;
    const nova = { id: Date.now(), nome: listaNome, itens: itens.map(i=>({...i})) };
    const novoHist = [...historico, nova];
    setHistorico(novoHist);
    localStorage.setItem("historico_listas_v1", JSON.stringify(novoHist));
    setListaNome("");
  };

  const totalGeral = itens.reduce((acc,item)=>{
    const precoNum = typeof item.preco==="number"?item.preco:Number(item.preco);
    if (!precoNum||Number.isNaN(precoNum)) return acc;
    return acc + item.quantidade*precoNum;
  },0);

  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-center">Lista de Compras</h1>

      {/* Nome da lista */}
      <div className="bg-white p-4 rounded-2xl shadow space-y-2">
        <h2 className="text-lg font-semibold">Nome da lista</h2>
        <input placeholder="Ex: Mercado Novembro" value={listaNome} onChange={e=>setListaNome(e.target.value)} className="p-2 border rounded w-full"/>
        <button onClick={salvarListaNoHistorico} className="p-2 bg-blue-600 text-white rounded-xl w-full">Salvar lista</button>
      </div>

      {/* Navegação */}
      <div className="flex gap-3 justify-center mb-4">
        <button onClick={()=>setPagina("criar")} className={`px-4 py-2 rounded-2xl ${pagina==="criar"?"bg-black text-white":"bg-gray-200"}`}>Criar Lista</button>
        <button onClick={()=>setPagina("mercado")} className={`px-4 py-2 rounded-2xl ${pagina==="mercado"?"bg-black text-white":"bg-gray-200"}`}>No Mercado</button>
      </div>

      {/* Criar Lista */}
      {pagina==="criar" && (
        <div className="bg-white p-4 rounded-2xl shadow space-y-4">
          <h2 className="text-xl font-semibold">Adicionar itens</h2>

          <div className="grid grid-cols-3 gap-2 text-center">
            {['Alimentos','Limpeza','Outros'].map(cat=>(
              <button key={cat} onClick={()=>setCategoria(cat)} className={`p-2 rounded-xl border ${categoria===cat?"bg-black text-white":"bg-gray-100"}`}>{cat}</button>
            ))}
          </div>

          <input placeholder="Produto" value={nome} onChange={e=>setNome(e.target.value)} className="p-2 border rounded w-full"/>
          <input type="number" placeholder="Quantidade" min={1} value={quantidade} onChange={e=>setQuantidade(e.target.value)} className="p-2 border rounded w-full"/>
          <button onClick={adicionarItem} className="p-3 bg-black text-white rounded-2xl w-full">Adicionar à lista</button>

          {/* Itens agrupados */}
          <div className="mt-4">
            {['Alimentos','Limpeza','Outros'].map(cat=>(
              <div key={cat} className="mb-3">
                <h3 className="font-semibold">{cat}</h3>
                <ul>
                  {itens.filter(it=>it.categoria===cat).map(it=>(<li key={it.id} className="text-sm">{it.nome} — Qtd: {it.quantidade}</li>))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Página Mercado */}
      {pagina==="mercado" && (
        <div className="space-y-4">
          {itens.length===0 && <p className="text-center text-gray-500">Nenhum item na lista.</p>}
          {itens.map(item=>(
            <div key={item.id} className="flex flex-col gap-3 p-4 bg-white rounded-2xl shadow">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold">{item.nome}</p>
                  <p className="text-sm text-gray-500">Categoria: {item.categoria}</p>
                  <p className="text-sm">Qtd: {item.quantidade}</p>
                </div>
                <button onClick={()=>removerItem(item.id)} className="px-3 py-1 rounded-xl bg-red-500 text-white">Remover</button>
              </div>
              <select value={item.categoria} onChange={e=>atualizarCategoria(item.id,e.target.value)} className="p-2 border rounded">
                <option value="Alimentos">Alimentos</option>
                <option value="Limpeza">Limpeza</option>
                <option value="Outros">Outros</option>
              </select>
              <input type="number" min={1} value={item.quantidade} onChange={e=>atualizarQuantidade(item.id,e.target.value)} className="p-2 border rounded"/>
              <input type="number" placeholder="Preço" value={item.preco||""} onChange={e=>atualizarPreco(item.id,e.target.value)} className="p-2 border rounded"/>
            </div>
          ))}

          <div className="text-center p-4 bg-white shadow rounded-2xl">
            <h2 className="text-xl font-bold">Total: R$ {totalGeral.toFixed(2)}</h2>
          </div>

          {historico.length>0 && (
            <div className="bg-white p-3 rounded-xl shadow">
              <h3 className="font-semibold">Últimas listas salvas</h3>
              <ul className="text-sm mt-2">
                {historico.slice(-5).reverse().map(h=><li key={h.id} className="mb-1">{h.nome} — {h.itens.length} itens</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
