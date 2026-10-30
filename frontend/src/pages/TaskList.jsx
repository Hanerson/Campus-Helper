import { useState } from 'react';
import { Clock, Flame, MapPin, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { taskAPI } from '../services/api';
import useApi from '../hooks/useApi';
import useDebouncedValue from '../hooks/useDebouncedValue';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import StatusPill from '../components/ui/StatusPill';
import Pagination from '../components/ui/Pagination';
import { CATEGORIES } from '../constants/categories';
import { formatDateTime, formatPrice } from '../utils/format';

const ALL_CATEGORIES = '全部';
const PAGE_SIZE = 10;
const SORT_OPTIONS = ['最新发布', '报酬最高', '截止最近'];

// 把后端的报酬字符串折算成可比较的数字（免费 / 0 记为 0，去掉前缀 ￥）
const priceValue = (price) => {
  if (price === 0 || price === '0' || price === '免费' || price == null) return 0;
  const value = Number(String(price).replace(/^￥/, '').trim());
  return Number.isFinite(value) ? value : 0;
};

const SORTERS = {
  报酬最高: (a, b) => priceValue(b.price) - priceValue(a.price),
  截止最近: (a, b) => String(a.endTime || '').localeCompare(String(b.endTime || ''))
};

export default function TaskList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [sortKey, setSortKey] = useState('最新发布');
  const [pageNum, setPageNum] = useState(1);

  const debouncedSearch = useDebouncedValue(searchTerm, 300);
  const currentStuId = localStorage.getItem('current_stuId');

  const { data, loading, error, reload } = useApi(async () => {
    const params = { pageNum, pageSize: PAGE_SIZE };
    if (selectedCategory !== ALL_CATEGORIES) {
      return taskAPI.getTasksByCategory(selectedCategory, params);
    }
    if (debouncedSearch) {
      return taskAPI.searchTasks(debouncedSearch, params);
    }
    return taskAPI.getTaskList(params);
  }, [selectedCategory, debouncedSearch, pageNum]);

  const list = data?.data?.list ?? [];
  const total = data?.data?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  // 排序只在当前页内进行，并且不会改动请求回来的数组
  const sorter = SORTERS[sortKey];
  const tasks = sorter ? [...list].sort(sorter) : list;

  const hasFilter = selectedCategory !== ALL_CATEGORIES || searchTerm.trim() !== '';

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setPageNum(1);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSearchTerm('');
    setPageNum(1);
  };

  const handleClearFilters = () => {
    setSelectedCategory(ALL_CATEGORIES);
    setSearchTerm('');
    setPageNum(1);
  };

  const currentStuIdText = currentStuId == null ? '' : String(currentStuId);

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans pb-20 overflow-x-hidden">
      <AppHeader title="任务大厅" backTo="/dashboard" />

      <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-7xl mx-auto">
        <div className="space-y-6">
          {/* 搜索、分类与排序 */}
          <div className="border border-line bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-4 top-3.5 text-muted" size={18} />
                <input
                  type="text"
                  placeholder="搜索任务标题、描述…"
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-line text-sm text-ink placeholder:text-muted focus:outline-none focus:border-brand transition"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-muted shrink-0">
                排序
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value)}
                  className="px-4 py-3 bg-white border border-line text-sm font-bold text-ink focus:outline-none focus:border-brand transition"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {[ALL_CATEGORIES, ...CATEGORIES].map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryChange(category)}
                  className={`px-4 py-2 text-sm font-bold transition border ${
                    selectedCategory === category
                      ? 'bg-brand border-brand text-white hover:bg-brand-hover'
                      : 'bg-white border-line text-muted hover:bg-brand-soft'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* 任务列表的加载 / 错误 / 空 / 数据四种形态 */}
          <div className="border border-line bg-white divide-y divide-line shadow-sm">
            {loading ? (
              Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="p-6 md:p-8 animate-pulse">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <div className="h-5 w-16 bg-line" />
                    <div className="h-5 w-20 bg-line" />
                    <div className="h-5 w-14 bg-line" />
                  </div>
                  <div className="h-5 w-2/3 bg-line mb-3" />
                  <div className="h-4 w-full bg-line mb-2" />
                  <div className="h-4 w-1/2 bg-line" />
                </div>
              ))
            ) : error ? (
              <ErrorState message={error.message || '任务列表加载失败'} onRetry={reload} />
            ) : tasks.length === 0 ? (
              <EmptyState
                title={hasFilter ? '没有符合条件的任务' : '暂无任务'}
                hint={
                  hasFilter
                    ? '当前筛选条件下没有任务，换个分类或关键词试试。'
                    : '任务大厅暂时没有待接的任务，稍后再来看看。'
                }
                action={
                  hasFilter ? (
                    <button
                      onClick={handleClearFilters}
                      className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                    >
                      清除筛选
                    </button>
                  ) : null
                }
              />
            ) : (
              tasks.map((task) => {
                const isPublisher =
                  currentStuIdText !== '' && String(task.publisherStuId) === currentStuIdText;
                const isAccepter =
                  currentStuIdText !== '' && String(task.accepterStuId) === currentStuIdText;

                return (
                  <div
                    key={task.id}
                    onClick={() => navigate(`/taskhall/${task.id}`)}
                    className="p-6 md:p-8 hover:bg-brand-soft transition cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                  >
                    <div className="space-y-3 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {task.isUrgent ? (
                          <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 text-xs font-bold">
                            <Flame size={12} /> 加急
                          </span>
                        ) : null}
                        <span className="bg-brand-soft text-brand border border-line px-2.5 py-0.5 text-xs font-bold">
                          {task.category}
                        </span>
                        <StatusPill status={task.completionStatus} />
                        {isPublisher ? (
                          <span className="bg-brand text-white px-2.5 py-0.5 text-xs font-bold">我发布的</span>
                        ) : null}
                        {isAccepter ? (
                          <span className="bg-brand text-white px-2.5 py-0.5 text-xs font-bold">我接的</span>
                        ) : null}
                      </div>
                      <h3 className="text-lg font-bold text-ink">{task.title}</h3>
                      <p className="text-muted text-sm leading-relaxed line-clamp-2">
                        {task.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted pt-1">
                        <span className="flex items-center gap-1.5">
                          <MapPin size={14} className="text-brand" />
                          交接地点：{task.location || '未填写'}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={14} />
                          截止：{formatDateTime(task.endTime)}
                        </span>
                      </div>
                    </div>

                    <div className="w-full md:w-auto shrink-0 flex md:flex-col justify-between items-center md:items-end gap-2 border-t md:border-t-0 pt-4 md:pt-0 border-line">
                      <div className="text-2xl font-black text-brand tracking-tight">
                        {formatPrice(task.price)}
                      </div>
                      <span className="text-xs font-bold text-ink">查看详情 &rarr;</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Pagination page={pageNum} totalPages={totalPages} onChange={setPageNum} />
        </div>
      </main>
    </div>
  );
}
