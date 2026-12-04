import {CoverageDemo} from '@/components/coverage-demo';
export const metadata={title:'TEST ONLY · Match flow preview',robots:{index:false,follow:false}};
export default async function DemoPage({searchParams}:{searchParams:Promise<{tab?:string}>}){const params=await searchParams;return <div className="container page"><CoverageDemo initialNow={Date.now()} initialTab={params.tab==='live'?'Live':params.tab==='completed'?'Completed':'Upcoming'}/></div>;}
