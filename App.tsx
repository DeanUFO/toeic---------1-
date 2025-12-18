import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { RootCard } from './components/RootCard';
import { WordDetail } from './components/WordDetail';
import { INITIAL_ROOTS } from './constants';
import { RootItem, ItemType, FrequencyLevel, PartOfSpeech } from './types';
import { Filter, Search, Download, BarChart3, LayoutGrid, List, Tag } from 'lucide-react';

const FILTER_LABELS: Record<string, string> = {
  'All': '全部類別',
  [ItemType.PREFIX]: '字首 (Prefix)',
  [ItemType.ROOT]: '字根 (Root)',
  [ItemType.SUFFIX]: '字尾 (Suffix)',
};

const FREQ_FILTER_LABELS: Record<string, string> = {
  'All': '所有頻率',
  [FrequencyLevel.HIGH]: '高頻 (High)',
  [FrequencyLevel.MID]: '中頻 (Mid)',
};

const POS_FILTER_LABELS: Record<string, string> = {
  'All': '所有詞性',
  [PartOfSpeech.NOUN]: '名詞 (Noun)',
  [PartOfSpeech.VERB]: '動詞 (Verb)',
  [PartOfSpeech.ADJ]: '形容詞 (Adj)',
  [PartOfSpeech.ADV]: '副詞 (Adv)',
  [PartOfSpeech.GENERAL]: '通用 (Gen)',
};

const App: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<RootItem | null>(null);
  const [filterType, setFilterType] = useState<ItemType | 'All'>('All');
  const [filterFreq, setFilterFreq] = useState<FrequencyLevel | 'All'>('All');
  const [filterPos, setFilterPos] = useState<PartOfSpeech | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768 ? 'list' : 'grid';
    }
    return 'grid';
  });

  const filteredItems = useMemo(() => {
    return INITIAL_ROOTS.filter(item => {
      const matchesType = filterType === 'All' || item.type === filterType;
      const matchesFreq = filterFreq === 'All' || item.frequency === filterFreq;
      const matchesPos = filterPos === 'All' || item.pos === filterPos;
      const matchesSearch = item.key.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.meaning.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.commonWords.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesFreq && matchesPos && matchesSearch;
    });
  }, [filterType, filterFreq, filterPos, searchQuery]);

  const counts = useMemo(() => {
    return {
      'All': INITIAL_ROOTS.length,
      [ItemType.PREFIX]: INITIAL_ROOTS.filter(i => i.type === ItemType.PREFIX).length,
      [ItemType.ROOT]: INITIAL_ROOTS.filter(i => i.type === ItemType.ROOT).length,
      [ItemType.SUFFIX]: INITIAL_ROOTS.filter(i => i.type === ItemType.SUFFIX).length,
    };
  }, []);

  const handleDownloadCSV = () => {
    const data = filteredItems;
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `TOEIC_Vocab_${dateStr}.csv`;

    const headers = ['ID', 'Type (類別)', 'Part of Speech (詞性)', 'Key (詞綴)', 'Meaning (意義)', 'Frequency (頻率)', 'Example (範例)', 'Common Words (常見單字)'];
    
    const rows = data.map(item => [
      item.id,
      FILTER_LABELS[item.type] || item.type,
      item.pos ? POS_FILTER_LABELS[item.pos] : '',
      item.key,
      item.meaning,
      item.frequency,
      item.example,
      item.commonWords
    ]);

    const escapeCsv = (field: any) => {
      let stringValue = field === null || field === undefined ? '' : String(field);
      if (stringValue.startsWith('-') || stringValue.startsWith('=') || stringValue.startsWith('+') || stringValue.startsWith('@')) {
        stringValue = `\t${stringValue}`;
      }
      const escaped = stringValue.replace(/"/g, '""').replace(/[\r\n]+/g, ' '); 
      return `"${escaped}"`;
    };

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(escapeCsv).join(','))
    ].join('\n');

    const BOM = new Uint8Array([0xEF, 0xBB, 0xBF]);
    const blob = new Blob([BOM, csvContent], { type: 'text/csv;charset=utf-8;' });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {selectedItem ? (
          <WordDetail item={selectedItem} onBack={() => setSelectedItem(null)} />
        ) : (
          <div className="animate-in fade-in duration-500">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3">
                透過詞源掌握 TOEIC 單字 <br className="hidden md:block"/>
              </h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                已收錄超過 500 項必考字首、字根與字尾，系統化累積字彙量。
              </p>
            </div>

            <div className="flex flex-col gap-4 mb-8 sticky top-20 z-20 bg-slate-50/95 p-4 rounded-xl backdrop-blur-sm border border-slate-100 shadow-sm">
              <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center">
                <div className="flex gap-2 overflow-x-auto w-full xl:w-auto pb-2 xl:pb-0 scrollbar-hide">
                  {(['All', ItemType.PREFIX, ItemType.ROOT, ItemType.SUFFIX] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setFilterType(type)}
                      className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
                        filterType === type 
                        ? 'bg-slate-900 text-white' 
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>{FILTER_LABELS[type]}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        filterType === type 
                        ? 'bg-slate-700 text-slate-200' 
                        : 'bg-slate-100 text-slate-500'
                      }`}>
                        {counts[type]}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 w-full xl:w-auto">
                  <div className="relative w-full sm:flex-1 min-w-[200px]">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search size={16} className="text-slate-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="搜尋詞綴、意義或單字..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-shadow"
                    />
                  </div>
                  
                  <div className="flex items-center bg-white p-1 rounded-lg border border-slate-200 shrink-0">
                    <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-indigo-100 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>
                      <LayoutGrid size={18} />
                    </button>
                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-indigo-100 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>
                      <List size={18} />
                    </button>
                  </div>

                  <button
                    onClick={handleDownloadCSV}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium shadow-sm w-full sm:w-auto justify-center"
                  >
                    <Download size={16} />
                    下載 CSV
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-200 w-full overflow-x-auto">
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-1">
                    <BarChart3 size={14} />
                    頻率:
                  </span>
                  {(['All', FrequencyLevel.HIGH, FrequencyLevel.MID] as const).map((freq) => (
                     <button
                     key={freq}
                     onClick={() => setFilterFreq(freq)}
                     className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors shrink-0 border ${
                       filterFreq === freq
                       ? 'bg-teal-50 text-teal-700 border-teal-200'
                       : 'bg-transparent text-slate-500 border-transparent hover:bg-white hover:text-slate-700'
                     }`}
                   >
                     {FREQ_FILTER_LABELS[freq]}
                   </button>
                  ))}
                </div>

                <div className="hidden sm:block w-px bg-slate-200 h-6 self-center"></div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-1">
                    <Tag size={14} />
                    詞性:
                  </span>
                  {(['All', PartOfSpeech.NOUN, PartOfSpeech.VERB, PartOfSpeech.ADJ, PartOfSpeech.ADV, PartOfSpeech.GENERAL] as const).map((pos) => (
                     <button
                     key={pos}
                     onClick={() => setFilterPos(pos)}
                     className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors shrink-0 border ${
                       filterPos === pos
                       ? 'bg-blue-50 text-blue-700 border-blue-200'
                       : 'bg-transparent text-slate-500 border-transparent hover:bg-white hover:text-slate-700'
                     }`}
                   >
                     {POS_FILTER_LABELS[pos].split(' ')[0]}
                   </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredItems.length > 0 ? (
              <div className={
                viewMode === 'grid' 
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                  : "flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden"
              }>
                {filteredItems.map((item) => (
                  <RootCard 
                    key={item.id} 
                    item={item} 
                    onClick={setSelectedItem} 
                    viewMode={viewMode}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="inline-block p-4 rounded-full bg-slate-100 mb-4">
                  <Filter size={32} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-900">找不到相關項目</h3>
                <p className="text-slate-500">請嘗試調整您的搜尋關鍵字或篩選條件。</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;