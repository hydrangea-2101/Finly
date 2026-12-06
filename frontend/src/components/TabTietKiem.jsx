import { useEffect, useState } from "react";
import { dinhDangTien, layBaoCaoTietKiem } from "../api/finlyApi";

function dinhDangThangNam(thang) {
  const [namStr, thangStr] = (thang || "").split("-");
  if (!namStr || !thangStr) {
    return thang;
  }
  return `${thangStr}/${namStr}`;
}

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
    <div className="finly-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h3 className="text-sm font-semibold text-[#111827]">
          Thu & Chi theo tháng
        </h3>
        <div className="flex items-center gap-4 text-xs text-[#6B7280]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            Tổng thu
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            Tổng chi
          </span>
        </div>
      </div>

      <div className="h-56 flex items-end justify-around gap-3 pt-6 border-b border-[#EAECEF] pb-3">
        {cacThangGanNhat.map((dong) => {
          const caoThu = Math.max(
            dong.tong_thu > 0 ? 8 : 0,
            Math.round((dong.tong_thu / giaTriLonNhat) * 100),
          );
          const caoChi = Math.max(
            dong.tong_chi > 0 ? 8 : 0,
            Math.round((dong.tong_chi / giaTriLonNhat) * 100),
          );
          const nhanThang = dinhDangThangNam(dong.thang);
          return (
            <div
              key={dong.thang}
              className="flex-1 max-w-28 flex flex-col items-center gap-2 h-full justify-end"
            >
              <div className="w-full flex items-end justify-center gap-2 h-40">
                <div className="flex flex-col items-center justify-end h-full gap-1">
                  {dong.tong_thu > 0 && (
                    <span className="text-[10px] font-medium text-emerald-600 tabular-nums">
                      {dinhDangTienNgan(dong.tong_thu)}
                    </span>
                  )}
                  <div
                    title={`Thu ${nhanThang}: ${dinhDangTien(dong.tong_thu)}`}
                    className="w-6 sm:w-8 rounded-t-md bg-emerald-500 hover:bg-emerald-600 transition-all"
                    style={{ height: `${caoThu}%` }}
                  />
                </div>
                <div className="flex flex-col items-center justify-end h-full gap-1">
                  {dong.tong_chi > 0 && (
                    <span className="text-[10px] font-medium text-rose-600 tabular-nums">
                      {dinhDangTienNgan(dong.tong_chi)}
                    </span>
                  )}
                  <div
                    title={`Chi ${nhanThang}: ${dinhDangTien(dong.tong_chi)}`}
                    className="w-6 sm:w-8 rounded-t-md bg-rose-500 hover:bg-rose-600 transition-all"
                    style={{ height: `${caoChi}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-[#6B7280] tabular-nums">
                {nhanThang}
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
      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
        {loi}
      </div>
    );
  }

  if (dangTai || !baoCao) {
    return (
      <div className="finly-card rounded-2xl p-8 text-[#6B7280] text-sm">
        Đang tính toán quỹ tiết kiệm...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="finly-card rounded-2xl p-6 sm:p-7">
        <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
          Tổng tiết kiệm tích lũy
        </p>
        <p
          className={`text-3xl sm:text-4xl font-bold tracking-tight tabular-nums mt-2 ${
            baoCao.tong_tiet_kiem >= 0 ? "text-[#111827]" : "text-rose-600"
          }`}
        >
          {baoCao.tong_tiet_kiem > 0 ? "+" : ""}
          {dinhDangTien(baoCao.tong_tiet_kiem)}
        </p>
        <p className="text-xs text-[#6B7280] mt-2.5 max-w-xl">
          Tự động cộng dồn chênh lệch (Tổng thu − Tổng chi) qua tất cả các tháng.
        </p>
      </div>

      {baoCao.chi_tiet_theo_thang.length > 0 && (
        <BieuDoCotThuChi danhSachThang={baoCao.chi_tiet_theo_thang} />
      )}

      <div className="finly-card rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-[#111827] mb-4">
          Chi tiết theo tháng
        </h3>

        {baoCao.chi_tiet_theo_thang.length === 0 ? (
          <p className="text-sm text-[#6B7280]">
            Chưa có giao dịch nào để thống kê tiết kiệm.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-[#6B7280] border-b border-[#EAECEF]">
                <tr>
                  <th className="py-2.5 pr-4 font-medium">Tháng</th>
                  <th className="py-2.5 pr-4 font-medium">Tổng thu</th>
                  <th className="py-2.5 pr-4 font-medium">Tổng chi</th>
                  <th className="py-2.5 font-medium">Đóng góp tiết kiệm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {baoCao.chi_tiet_theo_thang.map((dong) => (
                  <tr key={dong.thang} className="hover:bg-[#F7F8FA]">
                    <td className="py-3.5 pr-4 font-medium text-[#111827] tabular-nums">
                      {dinhDangThangNam(dong.thang)}
                    </td>
                    <td className="py-3.5 pr-4 text-emerald-600 tabular-nums">
                      +{dinhDangTien(dong.tong_thu)}
                    </td>
                    <td className="py-3.5 pr-4 text-rose-600 tabular-nums">
                      -{dinhDangTien(dong.tong_chi)}
                    </td>
                    <td
                      className={`py-3.5 font-semibold tabular-nums ${
                        dong.chenh_lech >= 0
                          ? "text-emerald-600"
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
