/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Download, RotateCcw, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  buildJsonTemplate,
  CSV_TEMPLATE_CONTENT,
  IMPORT_REQUIRED_COLUMNS,
  parseImportFileContent,
  triggerDownload,
  type ImportParseResult,
} from '../lib/dataImport';
import type { TranslationDictionary } from '../lib/i18n';
import type { ConstituencyRecord, Language } from '../types';

interface DataImportViewProps {
  t: TranslationDictionary;
  lang: Language;
  constituencies: ConstituencyRecord[];
  importedCount: number;
  onApplyImport: (records: ConstituencyRecord[]) => void;
  onResetDefault: () => void;
  onOpenSeat: (id: string) => void;
}

export function DataImportView({
  t,
  lang,
  constituencies,
  importedCount,
  onApplyImport,
  onResetDefault,
  onOpenSeat,
}: DataImportViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<ImportParseResult | null>(null);
  const [uploadedName, setUploadedName] = useState<string>('');
  const [tableSearch, setTableSearch] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');

  const districts = useMemo(() => {
    const map = new Map<string, string>();
    constituencies.forEach((c) => {
      if (!map.has(c.district)) {
        map.set(c.district, lang === 'gu' ? c.districtGu : c.district);
      }
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [constituencies, lang]);

  const filteredDirectory = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return constituencies.filter((c) => {
      const matchDist = districtFilter === 'ALL' || c.district === districtFilter;
      if (!matchDist) return false;
      if (!q) return true;
      return [
        String(c.acNumber),
        c.nameEn,
        c.nameGu,
        c.district,
        c.districtGu,
        c.lokSabhaNameEn,
        c.mla.nameEn,
        c.mla.party,
        c.mp.nameEn,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [constituencies, districtFilter, tableSearch]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = parseImportFileContent(file.name, content);
      setPreview(result);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleApply = () => {
    if (!preview || preview.validRecords.length === 0) return;
    onApplyImport(preview.validRecords);
    setPreview(null);
    setUploadedName('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E2DDD3]">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F172A]">
            {t.importHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed mt-3">
            {t.importDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              triggerDownload(
                'gujarat-constituencies-template.csv',
                CSV_TEMPLATE_CONTENT,
                'text/csv;charset=utf-8;',
              )
            }
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border border-[#D4CEC2] rounded-md hover:bg-[#F2EEE6] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t.downloadCsvTemplate}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              triggerDownload(
                'gujarat-constituencies-template.json',
                buildJsonTemplate(),
                'application/json;charset=utf-8;',
              )
            }
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border border-[#D4CEC2] rounded-md hover:bg-[#F2EEE6] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t.downloadJsonTemplate}</span>
          </button>
        </div>
      </div>

      {/* Upload Box */}
      <div className="bg-white border border-[#E2DDD3] rounded-md p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
            {t.uploadPromptTitle}
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">{t.uploadPromptDesc}</p>
          <p className="text-xs text-[#64748B] pt-2">
            <strong className="font-medium text-[#334155]">{t.schemaTitle}:</strong>{' '}
            <span className="font-mono text-[11px]">{IMPORT_REQUIRED_COLUMNS.join(', ')}</span>
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            onChange={handleFileChange}
            className="sr-only"
            aria-label={t.chooseFile}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>{t.chooseFile}</span>
          </button>
          {importedCount > 0 && (
            <button
              type="button"
              onClick={onResetDefault}
              className="px-4 py-2.5 text-sm font-medium text-[#334155] bg-[#F2EEE6] rounded-md hover:bg-[#E7E0D4] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.resetSeedData}</span>
            </button>
          )}
        </div>
      </div>

      {/* Parse Preview */}
      {preview && (
        <section className="bg-white border border-[#C9C1B2] rounded-md p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              {uploadedName}
            </h2>
            <div className="flex items-center gap-4 text-xs">
              <span className="font-mono tabular-nums text-[#0F766E] font-medium">
                {t.validRowsLabel}: {preview.validRecords.length}
              </span>
              <span className="font-mono tabular-nums text-[#9A3412] font-medium">
                {t.skippedRowsLabel}: {preview.errors.length}
              </span>
            </div>
          </div>

          {preview.errors.length > 0 && (
            <ul className="bg-[#FBF1E6] border border-[#E5C8A7] rounded-sm p-3.5 text-xs text-[#9A3412] space-y-1 max-h-40 overflow-y-auto">
              {preview.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}

          {preview.validRecords.length > 0 && (
            <div className="overflow-x-auto border border-[#EAE5DA] rounded-sm">
              <table className="w-full text-left text-xs border-collapse min-w-[540px]">
                <thead className="bg-[#F2EEE6]/60 text-[#475569]">
                  <tr>
                    <th className="py-2 px-3 font-medium">AC</th>
                    <th className="py-2 px-3 font-medium">Constituency</th>
                    <th className="py-2 px-3 font-medium">District</th>
                    <th className="py-2 px-3 font-medium">MLA</th>
                    <th className="py-2 px-3 font-medium">MP</th>
                    <th className="py-2 px-3 font-medium">PINs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DA]">
                  {preview.validRecords.slice(0, 12).map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 px-3 font-mono tabular-nums">{r.acNumber}</td>
                      <td className="py-2 px-3 font-medium text-[#0F172A]">{r.nameEn}</td>
                      <td className="py-2 px-3 text-[#475569]">{r.district}</td>
                      <td className="py-2 px-3 text-[#334155]">
                        {r.mla.nameEn} ({r.mla.party})
                      </td>
                      <td className="py-2 px-3 text-[#334155]">
                        {r.mp.nameEn} ({r.mp.party})
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#64748B]">
                        {r.pinCodes.slice(0, 2).join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              disabled={preview.validRecords.length === 0}
              onClick={handleApply}
              className="px-5 py-2 text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B] disabled:opacity-50"
            >
              {t.applyImportButton}
            </button>
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                setUploadedName('');
              }}
              className="px-4 py-2 text-sm font-medium text-[#334155] hover:text-[#0F172A]"
            >
              {t.clearPreviewButton}
            </button>
          </div>
        </section>
      )}

      {/* Loaded Directory Table */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              {t.activeDirectoryTitle}
            </h2>
            <p className="font-mono tabular-nums text-xs text-[#64748B] mt-1">
              {t.importedCountLabel}: {constituencies.length} / 182
              {' · '}
              Showing {filteredDirectory.length}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder={lang === 'gu' ? 'બેઠક, MLA કે MP શોધો...' : 'Filter seat, AC, MLA, MP...'}
              aria-label="Filter loaded constituency directory"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#D4CEC2] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            />
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              aria-label="Filter directory by district"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#D4CEC2] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            >
              <option value="ALL">{t.allDistricts}</option>
              {districts.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white border border-[#E2DDD3] rounded-md overflow-x-auto max-h-[620px] overflow-y-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="sticky top-0 bg-[#F2EEE6] z-10">
              <tr className="border-b border-[#E2DDD3] text-xs text-[#64748B]">
                <th className="py-3 px-4 font-medium">AC</th>
                <th className="py-3 px-4 font-medium">Constituency</th>
                <th className="py-3 px-4 font-medium">District</th>
                <th className="py-3 px-4 font-medium">MLA</th>
                <th className="py-3 px-4 font-medium">Lok Sabha MP</th>
                <th className="py-3 px-4 font-medium">PIN</th>
                <th className="py-3 px-4 font-medium">Origin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE5DA] text-xs sm:text-sm">
              {filteredDirectory.map((seat) => (
                <tr key={seat.id} className="hover:bg-[#FBF9F5] transition-colors">
                  <td className="py-3 px-4 font-mono tabular-nums text-[#64748B]">
                    {seat.acNumber}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onOpenSeat(seat.id)}
                      className="font-medium text-[#0F172A] hover:text-[#C26D1F] underline decoration-transparent hover:decoration-[#C26D1F] underline-offset-4 text-left"
                    >
                      {lang === 'gu' ? seat.nameGu : seat.nameEn}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-[#475569]">
                    {lang === 'gu' ? seat.districtGu : seat.district}
                  </td>
                  <td className="py-3 px-4 text-[#334155]">
                    {lang === 'gu' ? seat.mla.nameGu : seat.mla.nameEn} · {seat.mla.party}
                  </td>
                  <td className="py-3 px-4 text-[#334155]">
                    {lang === 'gu' ? seat.mp.nameGu : seat.mp.nameEn} ({lang === 'gu' ? seat.lokSabhaNameGu : seat.lokSabhaNameEn})
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#64748B]">
                    {seat.pinCodes[0]}
                  </td>
                  <td className="py-3 px-4 text-xs whitespace-nowrap">
                    <span
                      className={
                        seat.dataOrigin === 'imported'
                          ? 'text-[#0F766E] font-medium'
                          : seat.dataOrigin === 'verified_detailed'
                          ? 'text-[#C26D1F] font-medium'
                          : 'text-[#64748B]'
                      }
                    >
                      {seat.dataOrigin === 'imported'
                        ? 'Imported'
                        : seat.dataOrigin === 'verified_detailed'
                        ? 'Verified Detailed'
                        : 'Verified Directory'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
