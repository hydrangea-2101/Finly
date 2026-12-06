import { useEffect, useState } from "react";
import { dinhDangTien, layBaoCaoTietKiem } from "../api/finlyApi";

function dinhDangTienNgan(soTien) {
  if (soTien >= 1_000_000_000) {
    return `${(soTien / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}tỷ`;
  }
  if (soTien >= 1_000_000) {
    return `${(soTien / 1_000_000).toFixed(1).replace(/\.0$/, "")}tr`;
  }
  if (soTien >= 1_000) {
    return `${Math.round(soTien / 1_000)}k`;
  }
  return `${soTien}đ`;
}

function BieuDoCotThuChi({ danhSachThang }) {
  const cacThangGanNhat = danhSachThang.slice(-6);
  const giaTriLonNhat = Math.max(
    1,
    ...cacThangGanNhat.flatMap((d) => [d.tong_thu, d.tong_chi]),
  );

  return (
    <div className="finly-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-semibold text-white">
            So sánh Thu & Chi theo tháng
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Hiển thị tối đa 6 tháng gần nhất có phát sinh giao dịch
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
            Tổng thu
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-400" />
            Tổng chi
          </span>
        </div>
      </div>

      <div className="h-56 flex items-end justify-around gap-3 pt-6 border-b border-[#262B36] pb-3">
        {cacThangGanNhat.map((dong) => {
          const caoThu = Math.max(
            dong.tong_thu > 0 ? 8 : 0,
            Math.round((dong.tong_thu / giaTriLonNhat) * 100),
          );
          const caoChi = Math.max(
            dong.tong_chi > 0 ? 8 : 0,
            Math.round((dong.tong_chi / giaTriLonNhat) * 100),
          );
          return (
            <div
              key={dong.thang}
              className="flex-1 max-w-28 flex flex-col items-center gap-2 h-full justify-end"
            >
              <div className="w-full flex items-end justify-center gap-2 h-40">
                <div className="flex flex-col items-center justify-end h-full gap-1">
                  {dong.tong_thu > 0 && (
                    <span className="text-[10px] font-medium text-emerald-400 tabular-nums">
                      {dinhDangTienNgan(dong.tong_thu)}
                    </span>
                  )}
                  <div
                    title={`Thu ${dong.thang}: ${dinhDangTien(dong.tong_thu)}`}
                    className="w-6 sm:w-8 rounded-t-md bg-emerald-500/85 hover:bg-emerald-400 transition-all"
                    style={{ height: `${caoThu}%` }}
                  />
                </div>
                <div className="flex flex-col items-center justify-end h-full gap-1">
                  {dong.tong_chi > 0 && (
                    <span className="text-[10px] font-medium text-rose-400 tabular-nums">
                      {dinhDangTienNgan(dong.tong_chi)}
                    </span>
                  )}
                  <div
                    title={`Chi ${dong.thang}: ${dinhDangTien(dong.tong_chi)}`}
                    className="w-6 sm:w-8 rounded-t-md bg-rose-500/85 hover:bg-rose-400 transition-all"
                    style={{ height: `${caoChi}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-slate-400 tabular-nums">
                {dong.thang}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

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
      <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
        {loi}
      </div>
    );
  }

  if (dangTai || !baoCao) {
    return (
      <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-8 text-slate-400 text-sm">
        Đang tính toán quỹ tiết kiệm...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Hero tong tiet kiem tich luy */}
      <div className="relative overflow-hidden bg-[#14171D] border border-[#262B36] rounded-2xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Tổng tiết kiệm tích lũy
          </p>
          <p
            className={`text-3xl sm:text-4xl font-bold tabular-nums mt-2 ${
              baoCao.tong_tiet_kiem >= 0 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {dinhDangTien(baoCao.tong_tiet_kiem)}
          </p>
          <p className="text-xs text-slate-400 mt-3 max-w-xl">
            Tự động cộng dồn chênh lệch (Tổng thu − Tổng chi) qua tất cả các
            tháng; tháng chi vượt thu sẽ trừ lùi vào tổng tích lũy.
          </p>
        </div>
      </div>

      {baoCao.chi_tiet_theo_thang.length > 0 && (
        <BieuDoCotThuChi danhSachThang={baoCao.chi_tiet_theo_thang} />
      )}

      <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5">
        <h3 className="font-semibold text-white mb-4">
          Chi tiết theo từng tháng
        </h3>

        {baoCao.chi_tiet_theo_thang.length === 0 ? (
          <p className="text-sm text-slate-400">
            Chưa có giao dịch nào để thống kê tiết kiệm.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-400 border-b border-[#262B36]">
                <tr>
                  <th className="py-2.5 pr-4">Tháng</th>
                  <th className="py-2.5 pr-4">Tổng thu</th>
                  <th className="py-2.5 pr-4">Tổng chi</th>
                  <th className="py-2.5">Đóng góp tiết kiệm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262B36]/70">
                {baoCao.chi_tiet_theo_thang.map((dong) => (
                  <tr key={dong.thang} className="hover:bg-[#1A1E26]/40">
                    <td className="py-3.5 pr-4 font-semibold text-slate-200 tabular-nums">
                      {dong.thang}
                    </td>
                    <td className="py-3.5 pr-4 text-emerald-400 tabular-nums">
                      {dinhDangTien(dong.tong_thu)}
                    </td>
                    <td className="py-3.5 pr-4 text-rose-400 tabular-nums">
                      {dinhDangTien(dong.tong_chi)}
                    </td>
                    <td
                      className={`py-3.5 font-semibold tabular-nums ${
                        dong.chenh_lech >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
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
