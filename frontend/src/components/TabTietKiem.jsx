import { useEffect, useState } from "react";
import { dinhDangTien, layBaoCaoTietKiem } from "../api/finlyApi";

export default function TabTietKiem({ token, onHetPhien }) {
  const [baoCao, setBaoCao] = useState(null);
  const [dangTai, setDangTai] = useState(false);
  const [loi, setLoi] = useState("");

  useEffect(() => {
    async function taiTietKiem() {
      setDangTai(true);
      setLoi("");
      try {
        const duLieu = await layBaoCaoTietKiem(token);
        setBaoCao(duLieu);
      } catch (err) {
        if (err.status === 401) {
          onHetPhien();
          return;
        }
        setLoi(err.message);
      } finally {
        setDangTai(false);
      }
    }
    taiTietKiem();
  }, [token]);

  if (loi) {
    return (
      <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
        {loi}
      </div>
    );
  }

  if (dangTai || !baoCao) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-slate-500 text-sm">
        Đang tính toán quỹ tiết kiệm...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <p className="text-sm text-slate-500">Tổng tiết kiệm tích lũy</p>
        <p
          className={`text-3xl font-bold mt-2 ${
            baoCao.tong_tiet_kiem >= 0 ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {dinhDangTien(baoCao.tong_tiet_kiem)}
        </p>
        <p className="text-xs text-slate-500 mt-2">
          Tự động cộng dồn chênh lệch (Tổng thu - Tổng chi) qua tất cả các tháng;
          tháng chi vượt thu sẽ trừ lùi vào tổng tích lũy.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="font-semibold text-slate-900 mb-4">
          Chi tiết theo từng tháng
        </h3>

        {baoCao.chi_tiet_theo_thang.length === 0 ? (
          <p className="text-sm text-slate-500">
            Chưa có giao dịch nào để thống kê tiết kiệm.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2 pr-4">Tháng</th>
                  <th className="py-2 pr-4">Tổng thu</th>
                  <th className="py-2 pr-4">Tổng chi</th>
                  <th className="py-2">Đóng góp tiết kiệm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {baoCao.chi_tiet_theo_thang.map((dong) => (
                  <tr key={dong.thang}>
                    <td className="py-3 pr-4 font-medium text-slate-800">
                      {dong.thang}
                    </td>
                    <td className="py-3 pr-4 text-emerald-700">
                      {dinhDangTien(dong.tong_thu)}
                    </td>
                    <td className="py-3 pr-4 text-rose-600">
                      {dinhDangTien(dong.tong_chi)}
                    </td>
                    <td
                      className={`py-3 font-semibold ${
                        dong.chenh_lech >= 0
                          ? "text-emerald-700"
                          : "text-rose-600"
                      }`}
                    >
                      {dong.chenh_lech > 0 ? "+" : ""}
                      {dinhDangTien(dong.chenh_lech)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
