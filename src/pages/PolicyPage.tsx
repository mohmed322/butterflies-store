import { Link, useParams } from 'react-router-dom'
import { BRAND_CONTACT } from '../utils/format'

const POLICIES: Record<
  string,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  shipping: {
    title: 'سياسة الشحن والتوصيل',
    subtitle: 'نوصل طلبك بحب وعناية إلى جميع محافظات مصر',
    sections: [
      {
        heading: 'مدة التجهيز والتوصيل',
        body: 'القطع الجاهزة تُشحن خلال 2 إلى 4 أيام عمل، أما الطلبات المخصصة بالاسم أو المجات المجسمة بالصلصال الحراري فتستغرق من 3 إلى 7 أيام عمل للتجهيز اليدوي الدقيق.',
      },
      {
        heading: 'تكلفة الشحن',
        body: 'تختلف تكلفة الشحن حسب المحافظة (تبدأ من 80 ج.م للقاهرة والجيزة، 90 ج.م للدلتا ومدن القناة، 110–125 ج.م للصعيد والبحر الأحمر ومطروح والساحل الشمالي، و150 ج.م لسيناء والوادي الجديد)، والشحن مجاني تماماً للطلبات فوق 1,000 ج.م بعد الخصم.',
      },
    ],
  },
  refund: {
    title: 'سياسة الاستبدال والاسترجاع',
    subtitle: 'راحتك وثقتك في Butterflies أولوية لنا',
    sections: [
      {
        heading: 'حالات الاستبدال',
        body: 'يمكنك طلب استبدال المنتج خلال 3 أيام من الاستلام في حال وجود أي خطأ في الطلب أو تلف ناتج عن الشحن، بشرط التواصل معنا وإرفاق صورة للمنتج.',
      },
      {
        heading: 'القطع المخصصة بالاسم',
        body: 'المنتجات المصنوعة مخصوص باسم أو طلب خاص غير قابلة للاسترجاع إلا في حال وجود عيب تصنيع أو اختلاف عن التفاصيل المتفق عليها.',
      },
    ],
  },
  privacy: {
    title: 'سياسة الخصوصية',
    subtitle: 'نحترم خصوصيتك ونحمي بياناتك بالكامل',
    sections: [
      {
        heading: 'استخدام البيانات',
        body: 'نستخدم بياناتك (الاسم، رقم الهاتف، العنوان، البريد الإلكتروني) فقط لتأكيد الطلبات وتوصيلها والتواصل معك بخصوص طلبك.',
      },
      {
        heading: 'حماية الحساب',
        body: 'تُحفظ الحسابات وتُدار بأمان عبر Supabase Auth مع سياسات أمان صارمة على مستوى قاعدة البيانات (RLS).',
      },
    ],
  },
  terms: {
    title: 'الشروط والأحكام',
    subtitle: 'شروط استخدام متجر Butterflies Handmade Accessories',
    sections: [
      {
        heading: 'طبيعة المنتجات اليدوية',
        body: 'لأن جميع القطع مصنوعة يدوياً بحب، قد توجد اختلافات بسيطة جداً في درجات الألوان أو التفاصيل الدقيقة تزيد كل قطعة تميزاً وفرادة.',
      },
      {
        heading: 'الأسعار والخصومات',
        body: 'جميع الأسعار بالجنيه المصري (ج.م). يمكن تطبيق كود الخصم المتاح عند إتمام الطلب أونلاين حسب الشروط الموضحة.',
      },
    ],
  },
  faq: {
    title: 'الأسئلة الشائعة',
    subtitle: 'إجابات سريعة على أكثر الأسئلة تكراراً',
    sections: [
      {
        heading: 'إزاي أطلب مج أو ميدالية باسمي؟',
        body: 'اختاري المنتج الموضح عليه "حسب الطلب"، واكتبي الاسم والألوان اللي تحبيها في خانة الملاحظات قبل الإضافة للسلة، أو كلمينا على واتساب.',
      },
      {
        heading: 'هل فيه خصم أونلاين؟',
        body: `أيوه! استخدمي كود الخصم ${BRAND_CONTACT.promoCode} في السلة أو عند إتمام الطلب وهتحصلي على خصم 10% فوراً.`,
      },
      {
        heading: 'إزاي أتابع طلبي أو أعدل فيه؟',
        body: `تقدري تشوفي طلباتك من صفحة "حسابي"، أو تواصلي معانا مباشرة على واتساب: \u2066${BRAND_CONTACT.whatsappDisplay}\u2069.`,
      },
    ],
  },
}

export function PolicyPage() {
  const { slug = 'faq' } = useParams<{ slug: string }>()
  const page = POLICIES[slug] ?? POLICIES.faq

  return (
    <div className="soft-ice-section py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white bg-white p-7 shadow-sm sm:p-10">
          <p className="font-display text-lg font-semibold text-[#1D8DF2]">Butterflies Policies</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">{page.title}</h1>
          <p className="mt-2 text-sm text-slate-500">{page.subtitle}</p>

          <div className="mt-8 space-y-6">
            {page.sections.map((s) => (
              <div key={s.heading} className="rounded-2xl bg-sky-50/50 p-5">
                <h2 className="text-base font-bold text-[#0F172A]">{s.heading}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <Link
              to="/shop"
              className="inline-flex rounded-full bg-[#1D8DF2] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1565D8]"
            >
              العودة للمتجر
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
