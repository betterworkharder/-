import type {IndustryTag, NewsDetail, TrendCategory} from './data';

export const INDUSTRY_TAGS: readonly {id: IndustryTag; title: string}[] = [
  {id: 'competitive', title: '竞合动态'},
  {id: 'demand', title: '需求趋势'},
  {id: 'project', title: '项目机会'},
  {id: 'technology', title: '前沿技术'},
];

function industryTag(news: NewsDetail, sourceCategoryId: string): IndustryTag | undefined {
  if (sourceCategoryId === 'competitor') return 'competitive';
  if (sourceCategoryId === 'tech') return 'technology';
  if (sourceCategoryId === 'market') return 'demand';
  if (sourceCategoryId === 'funding') return 'project';
  if (sourceCategoryId === 'market-opportunity') {
    // The export joins information type and customer/project subject with a newline.
    const informationType = news.eventProperty.split(/\r?\n/, 1)[0].split('/')[0].trim();
    if (informationType === '市场与客户趋势' || informationType === '需求趋势') return 'demand';
    if (informationType === '资金与项目机会' || informationType === '项目机会') return 'project';
  }
  return undefined;
}

/** This reading change applies only to the requested issue; source data stays intact. */
export function groupIndustryCategories(categories: TrendCategory[], issueDate: string): TrendCategory[] {
  if (issueDate !== '2026-12-04' || categories.length === 0) return categories;
  if (categories.some((category) => category.id === 'industry')
    && categories.every((category) => category.id === 'policy' || category.id === 'industry')) {
    return categories;
  }
  const policy = categories.filter((category) => category.id === 'policy');
  const news = categories.filter((category) => category.id !== 'policy').flatMap((category) => (
    category.news.map((item) => {
      const sourceCategoryId = item.sourceCategoryId ?? category.id;
      return {...item, sourceCategoryId, industryTag: industryTag(item, sourceCategoryId)};
    })
  ));
  return [...policy, {
    id: 'industry',
    title: '行业动态',
    icon: 'Boxes',
    description: '跟踪竞合动态、需求趋势、项目机会与前沿技术。',
    news,
  }];
}
