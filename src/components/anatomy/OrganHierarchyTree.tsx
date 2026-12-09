import { Eye, EyeOff, GitMerge, Microscope, Sparkles } from 'lucide-react';
import type { AnatomyHierarchyNode } from '../../types/anatomy';

interface OrganHierarchyTreeProps {
  organName: string;
  scientificName: string;
  hierarchy?: AnatomyHierarchyNode[];
  highlightedKeywords: string[];
  hiddenKeywords: Set<string>;
  onSelectNodeKeywords: (keywords: string[], label: string) => void;
  onToggleHideKeywords: (keywords: string[], label: string) => void;
  compact?: boolean;
}

export function OrganHierarchyTree({
  organName,
  scientificName,
  hierarchy,
  highlightedKeywords,
  hiddenKeywords,
  onSelectNodeKeywords,
  onToggleHideKeywords,
  compact = false,
}: OrganHierarchyTreeProps) {
  if (!hierarchy || hierarchy.length === 0) return null;

  const isNodeHighlighted = (kws?: string[]) => {
    if (!kws || kws.length === 0 || highlightedKeywords.length === 0) return false;
    return kws.every((k) => highlightedKeywords.includes(k));
  };

  const isNodeHidden = (kws?: string[]) => {
    if (!kws || kws.length === 0 || hiddenKeywords.size === 0) return false;
    return kws.every((k) => hiddenKeywords.has(k));
  };

  return (
    <div className="rounded-2xl border border-slate-200/85 bg-white p-4">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <GitMerge className="h-4 w-4 text-[#1976D2]" />
          <div>
            <h3 className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#101C2C]`}>
              Hierarki Struktur Internal (Parent–Child)
            </h3>
            <p className="text-[11px] text-[#586A80]">
              {organName} (<span className="italic">{scientificName}</span>)
            </p>
          </div>
        </div>

        {(highlightedKeywords.length > 0 || hiddenKeywords.size > 0) && (
          <button
            type="button"
            onClick={() => {
              onSelectNodeKeywords([], '');
              if (hiddenKeywords.size > 0) {
                onToggleHideKeywords(Array.from(hiddenKeywords), 'Reset lapisan');
              }
            }}
            className="rounded-lg bg-[#E8F2FC] px-2.5 py-1 text-[11px] font-semibold text-[#1976D2] hover:bg-[#1976D2] hover:text-white transition-colors"
          >
            Reset Sub-Mesh
          </button>
        )}
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-[#586A80]">
        Klik nama bagian untuk menyorot & memfokuskan sub-mesh pada model 3D, atau gunakan ikon mata
        untuk mengupas lapisan luar.
      </p>

      <div className="mt-3 space-y-2.5">
        {hierarchy.map((group) => {
          const groupMicro = group.status === 'microscopic-note';
          const groupActive = isNodeHighlighted(group.meshKeywords);
          const groupHidden = isNodeHidden(group.meshKeywords);

          return (
            <div
              key={group.id}
              className="rounded-xl border border-slate-200/75 bg-[#F4F7FA]/75 p-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                {groupMicro ? (
                  <div className="flex items-start gap-2 min-w-0">
                    <Microscope className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-[#101C2C]">{group.name}</span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Skala Mikroskopis
                        </span>
                      </div>
                      {group.latinName && (
                        <p className="text-[11px] italic text-[#586A80]">{group.latinName}</p>
                      )}
                      {group.description && (
                        <p className="mt-1 text-[11px] leading-relaxed text-[#586A80]">
                          {group.description}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        if (!group.meshKeywords?.length) return;
                        onSelectNodeKeywords(
                          groupActive ? [] : group.meshKeywords,
                          group.name
                        );
                      }}
                      className={`flex-1 text-left rounded-lg px-2 py-1 transition-colors ${
                        groupActive
                          ? 'bg-[#1976D2] text-white'
                          : 'hover:bg-white text-[#101C2C]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Sparkles
                          className={`h-3 w-3 shrink-0 ${
                            groupActive ? 'text-white' : 'text-[#1976D2]'
                          }`}
                        />
                        <span className="text-xs font-bold">{group.name}</span>
                      </div>
                      {group.latinName && (
                        <p
                          className={`text-[10px] italic ${
                            groupActive ? 'text-blue-100' : 'text-[#586A80]'
                          }`}
                        >
                          {group.latinName}
                        </p>
                      )}
                    </button>

                    {group.meshKeywords && group.meshKeywords.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onToggleHideKeywords(group.meshKeywords!, group.name)}
                        title={
                          groupHidden
                            ? `Tampilkan lapisan ${group.name}`
                            : `Sembunyikan lapisan ${group.name}`
                        }
                        aria-label={
                          groupHidden
                            ? `Tampilkan lapisan ${group.name}`
                            : `Sembunyikan lapisan ${group.name}`
                        }
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-[#101C2C]"
                      >
                        {groupHidden ? (
                          <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Child Sub-Structures */}
              {group.children && group.children.length > 0 && (
                <div className="mt-2 ml-2 border-l-2 border-slate-200 pl-2.5 space-y-1">
                  {group.children.map((child) => {
                    const childActive = isNodeHighlighted(child.meshKeywords);
                    const childHidden = isNodeHidden(child.meshKeywords);

                    return (
                      <div
                        key={child.id}
                        className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 transition-colors ${
                          childActive
                            ? 'bg-[#1976D2] text-white shadow-xs'
                            : 'bg-white/90 text-[#253448] hover:bg-white'
                        } ${childHidden ? 'opacity-50' : ''}`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (!child.meshKeywords?.length) return;
                            onSelectNodeKeywords(
                              childActive ? [] : child.meshKeywords,
                              child.name
                            );
                          }}
                          className="flex-1 text-left min-w-0"
                        >
                          <p className="truncate text-[11px] font-semibold">{child.name}</p>
                          {child.latinName && (
                            <p
                              className={`truncate text-[10px] italic ${
                                childActive ? 'text-blue-100' : 'text-[#586A80]'
                              }`}
                            >
                              {child.latinName}
                            </p>
                          )}
                        </button>

                        {child.meshKeywords && child.meshKeywords.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onToggleHideKeywords(child.meshKeywords!, child.name)}
                            title={
                              childHidden
                                ? `Tampilkan ${child.name}`
                                : `Sembunyikan ${child.name}`
                            }
                            aria-label={
                              childHidden
                                ? `Tampilkan ${child.name}`
                                : `Sembunyikan ${child.name}`
                            }
                            className={`rounded-md p-1 transition-colors ${
                              childActive
                                ? 'text-white hover:bg-white/15'
                                : 'text-slate-400 hover:bg-slate-100 hover:text-[#101C2C]'
                            }`}
                          >
                            {childHidden ? (
                              <EyeOff className="h-3 w-3 text-amber-500" />
                            ) : (
                              <Eye className="h-3 w-3" />
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
