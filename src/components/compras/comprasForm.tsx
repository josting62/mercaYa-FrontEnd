import { useState } from "react";
import type { Compra, ProdVenta } from "../../types";
import Input from "../common/input";
import Select from "../common/select";
import Button from "../common/button";
import {
  METODOS_PAGO,
  ESTADOS_ENTREGA,
  ESTADOS_PAGO,
} from "../../utils/constants";
import { formatCOP } from "../../utils/formatters";

const EMPRESAS = [
  "InnoTech SAS",
  "GlobalParts Ltda",
  "DigitalStore CO",
  "LogiTech Distribuciones",
  "TechSupply Co.",
];

interface Props {
  initial?: Partial<Compra>;
  onSave: (data: Omit<Compra, "id">) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const emptyProd = (): ProdVenta => ({ n: "", p: 0, q: 1, d: 0 });

export default function CompraForm({
  initial,
  onSave,
  onCancel,
  loading,
}: Props) {
  const [empresa, setEmpresa] = useState(initial?.empresa || "");
  const [metodo, setMetodo] = useState(initial?.metodo || "");
  const [cuotas, setCuotas] = useState(initial?.cuotas || 1);
  const [fechaCompra, setFechaCompra] = useState(initial?.fechaCompra || "");
  const [fechaEnt, setFechaEnt] = useState(initial?.fechaEntrega || "");
  const [fechaPago, setFechaPago] = useState(initial?.fechaPago || "");
  const [estado, setEstado] = useState(initial?.estado || "pendiente");
  const [estadoPago, setEstadoPago] = useState(
    initial?.estadoPago || "no-pagado",
  );
  const [notas, setNotas] = useState(initial?.notas || "");
  const [prods, setProds] = useState<ProdVenta[]>(
    initial?.prods?.length ? initial.prods : [emptyProd()],
  );

  const updateProd = (
    i: number,
    field: keyof ProdVenta,
    val: string | number,
  ) =>
    setProds((prev) =>
      prev.map((p, idx) => (idx === i ? { ...p, [field]: val } : p)),
    );

  const addProd = () => setProds((p) => [...p, emptyProd()]);
  const removeProd = (i: number) =>
    setProds((p) => p.filter((_, idx) => idx !== i));

  const subtotal = prods.reduce((s, p) => s + p.p * p.q, 0);
  const descuento = prods.reduce((s, p) => s + p.p * p.q * (p.d / 100), 0);
  const total = subtotal - descuento;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empresa || !metodo) return;
    const validProds = prods.filter((p) => p.n && p.p > 0 && p.q > 0);
    if (!validProds.length) return;
    await onSave({
      empresa,
      metodo: metodo as Compra["metodo"],
      cuotas: +cuotas,
      fechaCompra,
      fechaEntrega: fechaEnt,
      fechaPago,
      estado: estado as Compra["estado"],
      estadoPago: estadoPago as Compra["estadoPago"],
      notas,
      prods: validProds,
      total,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Empresa y fechas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Empresa / Proveedor <span className="text-red-400">*</span>
          </label>
          <select
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
            required
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
          >
            <option value="">— Seleccionar empresa —</option>
            {EMPRESAS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>

        <Select
          label="Método de pago *"
          value={metodo}
          onChange={setMetodo}
          options={METODOS_PAGO.map((m) => ({ value: m, label: m }))}
          required
        />

        <Input
          label="Fecha de compra"
          type="date"
          value={fechaCompra}
          onChange={setFechaCompra}
        />
        <Input
          label="Fecha de entrega"
          type="date"
          value={fechaEnt}
          onChange={setFechaEnt}
        />
        <Input
          label="Fecha de pago"
          type="date"
          value={fechaPago}
          onChange={setFechaPago}
        />

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Cuotas
          </label>
          <div className="flex items-center gap-3">
            <select
              value={cuotas > 1 ? "si" : "no"}
              onChange={(e) => setCuotas(e.target.value === "no" ? 1 : 2)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-violet-500 transition"
            >
              <option value="no">Contado</option>
              <option value="si">A cuotas</option>
            </select>
            {cuotas > 1 && (
              <input
                type="number"
                min="2"
                max="60"
                value={cuotas}
                onChange={(e) => setCuotas(+e.target.value)}
                className="w-20 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-violet-500 transition"
              />
            )}
            {cuotas > 1 && total > 0 && (
              <span className="text-xs text-violet-600 dark:text-violet-400 font-bold">
                {formatCOP(total / cuotas)} c/u
              </span>
            )}
          </div>
        </div>

        <Select
          label="Estado de entrega"
          value={estado}
          onChange={setEstado}
          options={ESTADOS_ENTREGA.map((e) => ({
            value: e.value,
            label: e.label,
          }))}
        />
        <Select
          label="Estado de pago"
          value={estadoPago}
          onChange={setEstadoPago}
          options={ESTADOS_PAGO.map((e) => ({
            value: e.value,
            label: e.label,
          }))}
        />
      </div>

      {/* Método de pago visual */}
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Forma de pago
        </p>
        <div className="flex gap-2 flex-wrap">
          {METODOS_PAGO.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetodo(m)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition ${
                metodo === m
                  ? "border-violet-500 bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400"
                  : "border-slate-200 dark:border-slate-700 text-slate-500 hover:border-violet-300"
              }`}
            >
              {m === "Efectivo" ? "💵" : m === "Pago Móvil" ? "📱" : "🔁"} {m}
            </button>
          ))}
        </div>
      </div>

      {/* Productos */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Productos
          </p>
          <Button size="sm" variant="ghost" type="button" onClick={addProd}>
            ＋ Agregar
          </Button>
        </div>

        <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                  {[
                    "Producto",
                    "Precio",
                    "Cantidad",
                    "Desc. %",
                    "Subtotal",
                    "",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase text-left"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {prods.map((p, i) => {
                  const sub = p.p * p.q * (1 - p.d / 100);
                  return (
                    <tr
                      key={i}
                      className="border-b border-slate-100 dark:border-slate-800 last:border-0"
                    >
                      <td className="px-3 py-2">
                        <input
                          value={p.n}
                          onChange={(e) => updateProd(i, "n", e.target.value)}
                          placeholder="Nombre del producto"
                          className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 outline-none placeholder:text-slate-300"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="0"
                          value={p.p || ""}
                          onChange={(e) => updateProd(i, "p", +e.target.value)}
                          placeholder="0"
                          className="w-24 bg-transparent text-sm text-slate-800 dark:text-slate-100 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="1"
                          value={p.q}
                          onChange={(e) => updateProd(i, "q", +e.target.value)}
                          className="w-16 bg-transparent text-sm text-slate-800 dark:text-slate-100 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={p.d}
                          onChange={(e) => updateProd(i, "d", +e.target.value)}
                          className="w-16 bg-transparent text-sm text-slate-800 dark:text-slate-100 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-sm font-bold text-violet-600 dark:text-violet-400 whitespace-nowrap">
                        {formatCOP(sub)}
                      </td>
                      <td className="px-3 py-2">
                        {prods.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeProd(i)}
                            className="text-red-400 hover:text-red-600 text-lg leading-none"
                          >
                            ✕
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Total */}
        <div className="mt-3 p-4 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-xl flex justify-between items-center">
          <div className="text-sm text-slate-500 space-y-0.5">
            <p>
              Subtotal:{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {formatCOP(subtotal)}
              </span>
            </p>
            {descuento > 0 && (
              <p className="text-red-500">Descuento: -{formatCOP(descuento)}</p>
            )}
            {cuotas > 1 && total > 0 && (
              <p className="text-violet-600 dark:text-violet-400 font-semibold">
                {cuotas} cuotas de {formatCOP(total / cuotas)}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase">
              Total
            </p>
            <p className="text-2xl font-extrabold text-violet-600 dark:text-violet-400 tracking-tight">
              {formatCOP(total)}
            </p>
          </div>
        </div>
      </div>

      {/* Notas */}
      <div>
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Observaciones
        </label>
        <textarea
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          placeholder="Número de factura, condiciones del proveedor..."
          rows={2}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-violet-500 transition resize-none placeholder:text-slate-300"
        />
      </div>

      {/* Acciones */}
      <div className="flex justify-between pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="purple" disabled={loading}>
          {loading ? "Guardando..." : "💾 Guardar compra"}
        </Button>
      </div>
    </form>
  );
}
