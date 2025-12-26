'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  status: 'active' | 'inactive';
  image: string;
  description?: string;
  seo?: {
    title: string;
    description: string;
    keywords: string;
  };
}

interface Order {
  id: string;
  customer: string;
  email: string;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  date: string;
  items: number;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
  status: 'active' | 'inactive';
  joinDate: string;
  orders: number;
}

interface Page {
  id: string;
  name: string;
  url: string;
  status: 'published' | 'draft';
  lastModified: string;
  views: number;
  seo?: {
    title: string;
    description: string;
    keywords: string;
  };
  // Additional properties used in the page editor
  title?: string;
  content?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  showInMenu?: boolean;
  menuOrder?: number;
}

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  phone: string;
  address: string;
  socialMedia: {
    facebook: string;
    twitter: string;
    instagram: string;
    linkedin: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    defaultKeywords: string;
    googleAnalytics: string;
    googleTagManager: string;
  };
  maintenance: {
    enabled: boolean;
    message: string;
  };
}

interface ContentItem {
  id: string;
  title: string;
  type: 'page' | 'post' | 'media';
  status: 'published' | 'draft' | 'archived' | 'scheduled';
  author: string;
  lastModified: string;
  views: number;
  content?: string;
}

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  date: string;
  status: 'completed' | 'pending' | 'cancelled';
  paymentMethod: string;
}

interface Integration {
  id: string;
  name: string;
  type: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
  description: string;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'manager' | 'marketing' | 'support' | 'admin';
  status: 'active' | 'inactive';
  lastLogin: string;
  permissions: string[];
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  totalSpent: number;
  lastOrder: string;
  subscriptionEnd?: string;
  subscriptionType?: '1month' | '3months' | '6months' | '1year' | 'lifetime';
  status: 'active' | 'expired' | 'pending_renewal';
  orders: CustomerOrder[];
  country: string;
  birthDate?: string;
  joinDate: string;
}

interface CustomerOrder {
  id: string;
  date: string;
  amount: number;
  products: string[];
  status: 'completed' | 'pending' | 'delivered';
  licenseKey?: string;
  expiryDate?: string;
}

interface BackupItem {
  id: string;
  name: string;
  type: 'full' | 'database' | 'files' | 'settings';
  size: string;
  date: string;
  status: 'completed' | 'in_progress' | 'failed';
}

interface Notification {
  id: string;
  type: 'renewal' | 'error' | 'security' | 'update';
  title: string;
  message: string;
  date: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
}

interface CustomCode {
  id: string;
  name: string;
  location: 'header' | 'footer' | 'body';
  code: string;
  active: boolean;
  description: string;
}

interface Activity {
  id: string;
  type: 'whatsapp' | 'email' | 'order' | 'customer' | 'birthday' | 'renewal';
  description: string;
  timestamp: string;
  status: string;
  customerId?: string;
}

export default function AdminPortalPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSubTab, setActiveSubTab] = useState('overview');

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddPage, setShowAddPage] = useState(false);
  const [showSiteSettings, setShowSiteSettings] = useState(false);
  const [showEditPageModal, setShowEditPageModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);

  // Content Editor State
  const [showContentEditor, setShowContentEditor] = useState(false);
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);

  // SEO Analyzer State
  const [seoScore, setSeoScore] = useState(0);
  const [seoAnalysis, setSeoAnalysis] = useState({
    title: { score: 0, status: 'error', message: '' },
    description: { score: 0, status: 'error', message: '' },
    keywords: { score: 0, status: 'error', message: '' },
    content: { score: 0, status: 'error', message: '' },
    headings: { score: 0, status: 'error', message: '' },
    links: { score: 0, status: 'error', message: '' },
    images: { score: 0, status: 'error', message: '' },
    readability: { score: 0, status: 'error', message: '' }
  });

  // Content Editor Form State
  const [contentForm, setContentForm] = useState({
    title: '',
    content: '',
    type: 'page',
    status: 'draft',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    focusKeyword: '',
    slug: '',
    excerpt: '',
    featuredImage: '',
    categories: [],
    tags: [],
    publishDate: '',
    author: 'المدير'
  });

  // SEO Analysis Function
  const analyzeSEO = (formData: any) => {
    let totalScore = 0;
    const analysis = { ...seoAnalysis };

    // Title Analysis
    const titleLength = formData.metaTitle?.length || 0;
    if (titleLength === 0) {
      analysis.title = { score: 0, status: 'error', message: 'العنوان مطلوب' };
    } else if (titleLength < 30) {
      analysis.title = { score: 50, status: 'warning', message: 'العنوان قصير جداً (أقل من 30 حرف)' };
    } else if (titleLength > 60) {
      analysis.title = { score: 70, status: 'warning', message: 'العنوان طويل جداً (أكثر من 60 حرف)' };
    } else {
      analysis.title = { score: 100, status: 'success', message: 'طول العنوان مثالي' };
    }
    totalScore += analysis.title.score;

    // Description Analysis
    const descLength = formData.metaDescription?.length || 0;
    if (descLength === 0) {
      analysis.description = { score: 0, status: 'error', message: 'الوصف مطلوب' };
    } else if (descLength < 120) {
      analysis.description = { score: 60, status: 'warning', message: 'الوصف قصير (أقل من 120 حرف)' };
    } else if (descLength > 160) {
      analysis.description = { score: 70, status: 'warning', message: 'الوصف طويل (أكثر من 160 حرف)' };
    } else {
      analysis.description = { score: 100, status: 'success', message: 'طول الوصف مثالي' };
    }
    totalScore += analysis.description.score;

    // Keywords Analysis
    const hasKeywords = formData.metaKeywords?.length > 0;
    const hasFocusKeyword = formData.focusKeyword?.length > 0;
    if (!hasKeywords && !hasFocusKeyword) {
      analysis.keywords = { score: 0, status: 'error', message: 'الكلمات المفتاحية مطلوبة' };
    } else if (!hasFocusKeyword) {
      analysis.keywords = { score: 50, status: 'warning', message: 'الكلمة المفتاحية الرئيسية مطلوبة' };
    } else {
      const keywordInTitle = formData.metaTitle?.toLowerCase().includes(formData.focusKeyword?.toLowerCase());
      const keywordInContent = formData.content?.toLowerCase().includes(formData.focusKeyword?.toLowerCase());
      if (keywordInTitle && keywordInContent) {
        analysis.keywords = { score: 100, status: 'success', message: 'الكلمة المفتاحية موجودة في العنوان والمحتوى' };
      } else {
        analysis.keywords = { score: 70, status: 'warning', message: 'الكلمة المفتاحية غير موجودة في العنوان أو المحتوى' };
      }
    }
    totalScore += analysis.keywords.score;

    // Content Analysis
    const contentLength = formData.content?.length || 0;
    const wordCount = formData.content?.split(' ').length || 0;
    if (contentLength === 0) {
      analysis.content = { score: 0, status: 'error', message: 'المحتوى مطلوب' };
    } else if (wordCount < 300) {
      analysis.content = { score: 50, status: 'warning', message: `المحتوى قصير (${wordCount} كلمة، يُنصح بـ 300+ كلمة)` };
    } else {
      analysis.content = { score: 100, status: 'success', message: `طول المحتوى جيد (${wordCount} كلمة)` };
    }
    totalScore += analysis.content.score;

    // Headings Analysis
    const h1Count = (formData.content?.match(/<h1/g) || []).length;
    const h2Count = (formData.content?.match(/<h2/g) || []).length;
    if (h1Count === 0) {
      analysis.headings = { score: 30, status: 'warning', message: 'لا يوجد عنوان H1' };
    } else if (h1Count > 1) {
      analysis.headings = { score: 60, status: 'warning', message: 'يوجد أكثر من عنوان H1' };
    } else if (h2Count === 0) {
      analysis.headings = { score: 70, status: 'warning', message: 'لا توجد عناوين فرعية H2' };
    } else {
      analysis.headings = { score: 100, status: 'success', message: 'هيكل العناوين جيد' };
    }
    totalScore += analysis.headings.score;

    // Links Analysis
    const internalLinks = (formData.content?.match(/href="[^"]*"/g) || []).filter((link: string) => !link.includes('http')).length;
    const externalLinks = (formData.content?.match(/href="http[^"]*"/g) || []).length;
    if (internalLinks === 0 && externalLinks === 0) {
      analysis.links = { score: 50, status: 'warning', message: 'لا توجد روابط في المحتوى' };
    } else if (internalLinks === 0) {
      analysis.links = { score: 70, status: 'warning', message: 'لا توجد روابط داخلية' };
    } else {
      analysis.links = { score: 100, status: 'success', message: `${internalLinks} روابط داخلية، ${externalLinks} روابط خارجية` };
    }
    totalScore += analysis.links.score;

    // Images Analysis
    const images = (formData.content?.match(/<img[^>]*>/g) || []).length;
    const imagesWithAlt = (formData.content?.match(/<img[^>]*alt="[^"]+"/g) || []).length;
    if (images === 0) {
      analysis.images = { score: 80, status: 'info', message: 'لا توجد صور في المحتوى' };
    } else if (imagesWithAlt < images) {
      analysis.images = { score: 60, status: 'warning', message: `${images - imagesWithAlt} صور بدون نص بديل` };
    } else {
      analysis.images = { score: 100, status: 'success', message: `جميع الصور (${images}) تحتوي على نص بديل` };
    }
    totalScore += analysis.images.score;

    // Readability Analysis
    const sentences = formData.content?.split(/[.!?]+/).length || 0;
    const avgWordsPerSentence = sentences > 0 ? wordCount / sentences : 0;
    if (avgWordsPerSentence > 20) {
      analysis.readability = { score: 60, status: 'warning', message: 'الجمل طويلة، قد تؤثر على القراءة' };
    } else if (avgWordsPerSentence < 10) {
      analysis.readability = { score: 80, status: 'info', message: 'الجمل قصيرة، سهلة القراءة' };
    } else {
      analysis.readability = { score: 100, status: 'success', message: 'مستوى القراءة مثالي' };
    }
    totalScore += analysis.readability.score;

    const finalScore = Math.round(totalScore / 8);
    setSeoScore(finalScore);
    setSeoAnalysis(analysis);
  };

  // Handle Content Form Change
  const handleContentFormChange = (field: string, value: any) => {
    const updatedForm = { ...contentForm, [field]: value };
    setContentForm(updatedForm);

    // Auto-generate slug from title
    if (field === 'title') {
      const slug = value.toLowerCase()
        .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFa-z0-9\s]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      updatedForm.slug = slug;
      setContentForm(updatedForm);
    }

    // Auto-generate meta title if empty
    if (field === 'title' && !updatedForm.metaTitle) {
      updatedForm.metaTitle = value;
      setContentForm(updatedForm);
    }

    // Real-time SEO analysis
    analyzeSEO(updatedForm);
  };

  // Handle Content Save
  const handleSaveContent = () => {
    if (!contentForm.title.trim()) {
      alert('عنوان المحتوى مطلوب');
      return;
    }

    const newContent: ContentItem = {
      id: selectedContent?.id || Date.now().toString(),
      title: contentForm.title,
      type: contentForm.type as 'page' | 'post' | 'media',
      status: contentForm.status as 'published' | 'draft' | 'archived' | 'scheduled',
      author: contentForm.author,
      lastModified: new Date().toLocaleDateString('ar-EG'),
      views: selectedContent?.views || 0,
      content: contentForm.content
    };

    if (selectedContent) {
      // Update existing content
      setContentItems(prev => prev.map(item =>
        item.id === selectedContent.id ? newContent : item
      ));
    } else {
      // Add new content
      setContentItems(prev => [newContent, ...prev]);
    }

    // Reset form and close modal
    setContentForm({
      title: '',
      content: '',
      type: 'page',
      status: 'draft',
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      focusKeyword: '',
      slug: '',
      excerpt: '',
      featuredImage: '',
      categories: [],
      tags: [],
      publishDate: '',
      author: 'المدير'
    });
    setSelectedContent(null);
    setShowContentEditor(false);
    setSeoScore(0);

    alert('تم حفظ المحتوى بنجاح!');
  };

  // Open Content Editor
  const openContentEditor = (content?: ContentItem) => {
    if (content) {
      setSelectedContent(content);
      setContentForm({
        title: content.title,
        content: content.content || '',
        type: content.type,
        status: content.status,
        metaTitle: content.title,
        metaDescription: '',
        metaKeywords: '',
        focusKeyword: '',
        slug: content.title.toLowerCase().replace(/\s+/g, '-'),
        excerpt: '',
        featuredImage: '',
        categories: [],
        tags: [],
        publishDate: '',
        author: content.author
      });
    } else {
      setSelectedContent(null);
      setContentForm({
        title: '',
        content: '',
        type: 'page',
        status: 'draft',
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        focusKeyword: '',
        slug: '',
        excerpt: '',
        featuredImage: '',
        categories: [],
        tags: [],
        publishDate: '',
        author: 'المدير'
      });
    }
    setShowContentEditor(true);
    setSeoScore(0);
  };

  const [showFinancialModal, setShowFinancialModal] = useState(false);
  const [showIntegrationModal, setShowIntegrationModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);

  // New state variables for enhanced features
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [showAddIntegrationModal, setShowAddIntegrationModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedTeamMember, setSelectedTeamMember] = useState<TeamMember | null>(null);

  // WhatsApp Modal State
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [selectedCustomerForWhatsApp, setSelectedCustomerForWhatsApp] = useState<Customer | null>(null);
  const [whatsappMessage, setWhatsappMessage] = useState('');
  const [whatsappTemplates] = useState([
    'مرحباً {name}، نذكرك بأن اشتراكك سينتهي في {date}. تجديد الآن للحصول على خصم 20%!',
    'عزيزي {name}، شكراً لثقتك بنا. طلبك رقم #{order} جاهز للتسليم.',
    'أهلاً {name}، لديك عرض خاص: خصم 30% على جميع المنتجات. كود الخصم: SAVE30',
    'مرحباً {name}، نحن هنا لمساعدتك. كيف يمكننا خدمتك اليوم؟'
  ]);

  // Email Modal State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [selectedCustomerForEmail, setSelectedCustomerForEmail] = useState<Customer | null>(null);

  // Add Customer Modal State
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState<Omit<Customer, 'id' | 'joinDate' | 'orders' | 'lastOrder'>>({
    name: '',
    email: '',
    phone: '',
    whatsapp: '',
    country: 'مصر',
    birthDate: '',
    subscriptionType: '3months' as const,
    subscriptionEnd: '',
    totalSpent: 0,
    status: 'active' as const
  });

  // Mock data
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: 'Microsoft Office 365',
      price: 99.99,
      category: 'Software',
      stock: 150,
      status: 'active',
      image: 'https://readdy.ai/api/search-image?query=Microsoft%20Office%20365%20professional%20software%20package%20with%20clean%20modern%20design%20blue%20and%20white%20colors&width=300&height=200&seq=1&orientation=landscape',
      description: 'حزمة مايكروسوفت أوفيس 365 الكاملة مع جميع التطبيقات المكتبية',
      seo: {
        title: 'Microsoft Office 365 - حزمة البرامج المكتبية الكاملة',
        description: 'احصل على Microsoft Office 365 بأفضل الأسعار مع جميع التطبيقات المكتبية',
        keywords: 'مايكروسوفت أوفيس, office 365, برامج مكتبية'
      }
    },
    {
      id: '2',
      name: 'Adobe Creative Cloud',
      price: 199.99,
      category: 'Design',
      stock: 75,
      status: 'active',
      image: 'https://readdy.ai/api/search-image?query=Adobe%20Creative%20Cloud%20design%20software%20package%20with%20colorful%20creative%20tools%20and%20modern%20interface&width=300&height=200&seq=2&orientation=landscape',
      description: 'مجموعة أدوبي الإبداعية الكاملة للتصميم والإبداع'
    }
  ]);

  const [contentItems, setContentItems] = useState<ContentItem[]>([
    {
      id: '1',
      title: 'الصفحة الرئيسية',
      type: 'page',
      status: 'published',
      author: 'المدير',
      lastModified: '2024-01-15',
      views: 15420,
      content: '<h1>مرحباً بكم في مفتاحك</h1><p>متجرك الإلكتروني المتخصص في البرامج والتطبيقات</p>'
    },
    {
      id: '2',
      title: 'أحدث العروض والخصومات',
      type: 'post',
      status: 'published',
      author: 'فريق التسويق',
      lastModified: '2024-01-14',
      views: 8930,
      content: '<h2>عروض حصرية</h2><p>احصل على خصومات تصل إلى 50% على جميع البرامج</p>'
    }
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'TXN-001',
      type: 'income',
      amount: 299.99,
      description: 'بيع Microsoft Office 365',
      category: 'مبيعات البرامج',
      date: '2024-01-15',
      status: 'completed',
      paymentMethod: 'بطاقة ائتمان'
    },
    {
      id: 'TXN-002',
      type: 'expense',
      amount: 50.00,
      description: 'رسوم استضافة الموقع',
      category: 'تكاليف تشغيلية',
      date: '2024-01-13',
      status: 'completed',
      paymentMethod: 'تحويل بنكي'
    }
  ]);

  // New enhanced data
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      id: '1',
      name: 'أحمد محمد',
      email: 'ahmed@meftahk.com',
      role: 'manager',
      status: 'active',
      lastLogin: '2024-01-15 14:30',
      permissions: ['all']
    },
    {
      id: '2',
      name: 'فاطمة علي',
      email: 'fatima@meftahk.com',
      role: 'marketing',
      status: 'active',
      lastLogin: '2024-01-15 12:15',
      permissions: ['content', 'analytics', 'integrations']
    },
    {
      id: '3',
      name: 'محمد حسن',
      email: 'mohamed@meftahk.com',
      role: 'support',
      status: 'active',
      lastLogin: '2024-01-15 10:45',
      permissions: ['customers', 'orders']
    }
  ]);

  const [customers, setCustomers] = useState<Customer[]>([
    {
      id: '1',
      name: 'سارة أحمد محمد',
      email: 'sara.ahmed@example.com',
      phone: '+201234567890',
      whatsapp: '+201234567890',
      totalSpent: 599.97,
      lastOrder: 'ORD-001',
      subscriptionEnd: '2024-04-10',
      subscriptionType: '3months',
      status: 'active',
      country: 'مصر',
      birthDate: '1990-03-15',
      joinDate: '2023-10-10',
      orders: [
        {
          id: 'ORD-001',
          date: '2024-01-10',
          amount: 299.99,
          products: ['Microsoft Office 365'],
          status: 'completed',
          licenseKey: 'MSO-2024-XXXX-YYYY',
          expiryDate: '2024-04-10'
        },
        {
          id: 'ORD-002',
          date: '2023-10-10',
          amount: 299.98,
          products: ['Adobe Creative Cloud'],
          status: 'completed',
          licenseKey: 'ADC-2023-XXXX-YYYY',
          expiryDate: '2024-01-10'
        }
      ]
    },
    {
      id: '2',
      name: 'خالد محمود السعيد',
      email: 'khaled.mahmoud@example.com',
      phone: '+966501234567',
      whatsapp: '+966501234567',
      totalSpent: 899.95,
      lastOrder: 'ORD-003',
      subscriptionEnd: '2024-02-15',
      subscriptionType: '6months',
      status: 'pending_renewal',
      country: 'السعودية',
      birthDate: '1985-07-22',
      joinDate: '2023-08-15',
      orders: [
        {
          id: 'ORD-003',
          date: '2023-12-15',
          amount: 449.99,
          products: ['Windows Server 2022'],
          status: 'completed',
          licenseKey: 'WIN-2022-XXXX-YYYY',
          expiryDate: '2024-02-15'
        }
      ]
    },
    {
      id: '3',
      name: 'فاطمة علي حسن',
      email: 'fatima.ali@example.com',
      phone: '+971501234567',
      whatsapp: '+971501234567',
      totalSpent: 1299.94,
      lastOrder: 'ORD-004',
      subscriptionEnd: '2024-12-20',
      subscriptionType: '1year',
      status: 'active',
      country: 'الإمارات',
      birthDate: '1992-11-08',
      joinDate: '2023-12-20',
      orders: [
        {
          id: 'ORD-004',
          date: '2023-12-20',
          amount: 649.97,
          products: ['Autodesk Suite', 'Adobe Creative Cloud'],
          status: 'completed',
          licenseKey: 'ADS-2023-XXXX-YYYY',
          expiryDate: '2024-12-20'
        }
      ]
    }
  ]);

  const [backups, setBackups] = useState<BackupItem[]>([
    {
      id: '1',
      name: 'نسخة احتياطية كاملة - يناير 2024',
      type: 'full',
      size: '2.4 GB',
      date: '2024-01-15 02:00',
      status: 'completed'
    },
    {
      id: '2',
      name: 'نسخة قاعدة البيانات',
      type: 'database',
      size: '450 MB',
      date: '2024-01-14 02:00',
      status: 'completed'
    },
    {
      id: '3',
      name: 'نسخة الملفات والوسائط',
      type: 'files',
      size: '1.8 GB',
      date: '2024-01-13 02:00',
      status: 'completed'
    }
  ]);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'renewal',
      title: 'تجديد اشتراك قريب',
      message: 'اشتراك خالد محمود ينتهي خلال 5 أيام',
      date: '2024-01-15 14:30',
      read: false,
      priority: 'high'
    },
    {
      id: '2',
      type: 'security',
      title: 'محاولة دخول مشبوهة',
      message: 'تم اكتشاف محاولة دخول من IP غير معروف',
      date: '2024-01-15 12:15',
      read: false,
      priority: 'high'
    },
    {
      id: '3',
      type: 'update',
      title: 'تحديث أمني متاح',
      message: 'يتوفر تحديث أمني جديد للنظام',
      date: '2024-01-15 10:00',
      read: true,
      priority: 'medium'
    }
  ]);

  const [customCodes, setCustomCodes] = useState<CustomCode[]>([
    {
      id: '1',
      name: 'Google Analytics',
      location: 'header',
      code: `<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>`,
      active: true,
      description: 'تتبع زوار الموقع وتحليل السلوك'
    },
    {
      id: '2',
      name: 'Facebook Pixel',
      location: 'header',
      code: `<!-- Facebook Pixel -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', 'YOUR_PIXEL_ID');
fbq('track', 'PageView');
</script>`,
      active: false,
      description: 'تتبع التحويلات من إعلانات فيسبوك'
    }
  ]);

  // Enhanced integrations with more options
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: '1',
      name: 'Google Analytics',
      type: 'analytics',
      status: 'connected',
      lastSync: '2024-01-15 14:30',
      description: 'تحليلات الموقع والزوار'
    },
    {
      id: '2',
      name: 'Facebook Ads',
      type: 'marketing',
      status: 'connected',
      lastSync: '2024-01-15 12:15',
      description: 'إدارة الحملات الإعلانية'
    },
    {
      id: '3',
      name: 'TikTok Ads',
      type: 'marketing',
      status: 'disconnected',
      description: 'إعلانات تيك توك للوصول للجمهور الشاب'
    },
    {
      id: '4',
      name: 'LinkedIn Ads',
      type: 'marketing',
      status: 'connected',
      lastSync: '2024-01-15 11:30',
      description: 'إعلانات لينكد إن للشركات والمهنيين'
    },
    {
      id: '5',
      name: 'Shopify',
      type: 'ecommerce',
      status: 'disconnected',
      description: 'منصة التجارة الإلكترونية'
    },
    {
      id: '6',
      name: 'Mailchimp',
      type: 'marketing',
      status: 'connected',
      lastSync: '2024-01-15 10:45',
      description: 'التسويق عبر البريد الإلكتروني'
    },
    {
      id: '7',
      name: 'WhatsApp Business',
      type: 'communication',
      status: 'connected',
      lastSync: '2024-01-15 13:20',
      description: 'التواصل مع العملاء عبر واتساب'
    },
    {
      id: '8',
      name: 'Telegram Bot',
      type: 'communication',
      status: 'disconnected',
      description: 'بوت تليجرام للإشعارات والدعم'
    },
    {
      id: '9',
      name: 'Stripe',
      type: 'payment',
      status: 'connected',
      lastSync: '2024-01-15 14:00',
      description: 'معالجة المدفوعات الإلكترونية'
    },
    {
      id: '10',
      name: 'PayPal',
      type: 'payment',
      status: 'disconnected',
      description: 'مدفوعات باي بال'
    },
    {
      id: '11',
      name: 'Google Tag Manager',
      type: 'analytics',
      status: 'connected',
      lastSync: '2024-01-15 12:45',
      description: 'إدارة علامات التتبع'
    },
    {
      id: '12',
      name: 'Hotjar',
      type: 'analytics',
      status: 'disconnected',
      description: 'تحليل سلوك المستخدمين وخرائط الحرارة'
    },
    {
      id: '13',
      name: 'Intercom',
      type: 'communication',
      status: 'disconnected',
      description: 'دردشة مباشرة ودعم العملاء'
    },
    {
      id: '14',
      name: 'Zendesk',
      type: 'communication',
      status: 'disconnected',
      description: 'نظام إدارة تذاكر الدعم'
    },
    {
      id: '15',
      name: 'Slack',
      type: 'communication',
      status: 'connected',
      lastSync: '2024-01-15 13:45',
      description: 'تنبيهات الفريق والتواصل الداخلي'
    }
  ]);

  // Available integrations that can be added
  const availableIntegrations = [
    { name: 'Instagram Ads', type: 'marketing', description: 'إعلانات إنستجرام' },
    { name: 'Twitter Ads', type: 'marketing', description: 'إعلانات تويتر' },
    { name: 'Snapchat Ads', type: 'marketing', description: 'إعلانات سناب شات' },
    { name: 'YouTube Ads', type: 'marketing', description: 'إعلانات يوتيوب' },
    { name: 'Microsoft Ads', type: 'marketing', description: 'إعلانات مايكروسوفت' },
    { name: 'Amazon Ads', type: 'marketing', description: 'إعلانات أمازون' },
    { name: 'Pinterest Ads', type: 'marketing', description: 'إعلانات بينتريست' },
    { name: 'Reddit Ads', type: 'marketing', description: 'إعلانات ريديت' },
    { name: 'Quora Ads', type: 'marketing', description: 'إعلانات كورا' },
    { name: 'Taboola', type: 'marketing', description: 'إعلانات تابولا' },
    { name: 'Outbrain', type: 'marketing', description: 'إعلانات أوت برين' },
    { name: 'Google Ads', type: 'marketing', description: 'إعلانات جوجل' },
    { name: 'Bing Ads', type: 'marketing', description: 'إعلانات بينج' },
    { name: 'Apple Search Ads', type: 'marketing', description: 'إعلانات آبل' },
    { name: 'Criteo', type: 'marketing', description: 'إعلانات كريتيو' },
    { name: 'Adobe Analytics', type: 'analytics', description: 'تحليلات أدوبي' },
    { name: 'Mixpanel', type: 'analytics', description: 'تحليلات ميكس بانل' },
    { name: 'Amplitude', type: 'analytics', description: 'تحليلات أمبليتود' },
    { name: 'Segment', type: 'analytics', description: 'منصة تجميع البيانات' },
    { name: 'Klaviyo', type: 'marketing', description: 'تسويق عبر البريد الإلكتروني' },
    { name: 'SendGrid', type: 'marketing', description: 'إرسال الإيميلات' },
    { name: 'Twilio', type: 'communication', description: 'رسائل SMS ومكالمات' },
    { name: 'Discord', type: 'communication', description: 'تواصل عبر ديسكورد' },
    { name: 'Zoom', type: 'communication', description: 'مؤتمرات فيديو' },
    { name: 'Microsoft Teams', type: 'communication', description: 'تيمز مايكروسوفت' },
    { name: 'Salesforce', type: 'crm', description: 'إدارة علاقات العملاء' },
    { name: 'HubSpot', type: 'crm', description: 'منصة التسويق والمبيعات' },
    { name: 'Pipedrive', type: 'crm', description: 'إدارة المبيعات' },
    { name: 'Zoho CRM', type: 'crm', description: 'نظام إدارة العملاء' },
    { name: 'Monday.com', type: 'productivity', description: 'إدارة المشاريع' },
    { name: 'Asana', type: 'productivity', description: 'تنظيم المهام' },
    { name: 'Trello', type: 'productivity', description: 'لوحات المهام' },
    { name: 'Notion', type: 'productivity', description: 'مساحة العمل الرقمية' },
    { name: 'Airtable', type: 'productivity', description: 'قواعد البيانات المرنة' },
    { name: 'Zapier', type: 'automation', description: 'أتمتة المهام' },
    { name: 'IFTTT', type: 'automation', description: 'أتمتة الإجراءات' },
    { name: 'Make (Integromat)', type: 'automation', description: 'أتمتة متقدمة' },
    { name: 'AWS', type: 'cloud', description: 'خدمات أمازون السحابية' },
    { name: 'Google Cloud', type: 'cloud', description: 'خدمات جوجل السحابية' },
    { name: 'Microsoft Azure', type: 'cloud', description: 'خدمات مايكروسوفت السحابية' },
    { name: 'Cloudflare', type: 'security', description: 'حماية وتسريع المواقع' },
    { name: 'Sucuri', type: 'security', description: 'حماية المواقع' },
    { name: 'Wordfence', type: 'security', description: 'حماية ووردبريس' },
    { name: 'reCAPTCHA', type: 'security', description: 'حماية من البوتات' },
    { name: 'Akismet', type: 'security', description: 'فلترة الرسائل المزعجة' },
    { name: 'WooCommerce', type: 'ecommerce', description: 'متجر ووردبريس' },
    { name: 'Magento', type: 'ecommerce', description: 'منصة التجارة الإلكترونية' },
    { name: 'BigCommerce', type: 'ecommerce', description: 'متجر إلكتروني' },
    { name: 'PrestaShop', type: 'ecommerce', description: 'منصة التجارة المفتوحة' },
    { name: 'Square', type: 'payment', description: 'مدفوعات سكوير' },
    { name: 'Razorpay', type: 'payment', description: 'مدفوعات رازور باي' },
    { name: 'Paymob', type: 'payment', description: 'مدفوعات بايموب' },
    { name: 'Fawry', type: 'payment', description: 'مدفوعات فوري' },
    { name: 'Mada', type: 'payment', description: 'مدفوعات مدى' },
    { name: 'Tabby', type: 'payment', description: 'الدفع بالتقسيط' },
    { name: 'Tamara', type: 'payment', description: 'اشتري الآن وادفع لاحقاً' }
  ];

  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'ORD-001',
      customer: 'أحمد محمد',
      email: 'ahmed@example.com',
      total: 299.97,
      status: 'processing',
      date: '2024-01-15',
      items: 3
    },
    {
      id: 'ORD-002',
      customer: 'فاطمة علي',
      email: 'fatima@example.com',
      total: 149.99,
      status: 'shipped',
      date: '2024-01-14',
      items: 1
    }
  ]);

  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      name: 'أحمد محمد',
      email: 'ahmed@example.com',
      role: 'customer',
      status: 'active',
      joinDate: '2023-12-01',
      orders: 5
    },
    {
      id: '2',
      name: 'فاطمة علي',
      email: 'fatima@example.com',
      role: 'customer',
      status: 'active',
      joinDate: '2023-11-15',
      orders: 3
    }
  ]);

  const [pages, setPages] = useState<Page[]>([
    {
      id: '1',
      name: 'الصفحة الرئيسية',
      url: '/',
      status: 'published',
      lastModified: '2024-01-15',
      views: 15420,
      seo: {
        title: 'مفتاحك - متجرك الإلكتروني للبرامج والتطبيقات',
        description: 'احصل على أفضل البرامج والتطبيقات بأسعار مميزة من مفتاحك',
        keywords: 'برامج, تطبيقات, مايكروسفت, أدوبي'
      }
    },
    {
      id: '2',
      name: 'المنتجات',
      url: '/products',
      status: 'published',
      lastModified: '2024-01-14',
      views: 8930,
      seo: {
        title: 'جميع المنتجات - مفتاحك',
        description: 'تصفح جميع المنتجات المتاحة في متجر مفتاحك',
        keywords: 'منتجات, برامج, تطبيقات, متجر'
      }
    },
    {
      id: '3',
      name: 'حول الموقع',
      url: '/about',
      status: 'published',
      lastModified: '2024-01-13',
      views: 3240
    },
    {
      id: '4',
      name: 'اتصل بنا',
      url: '/contact',
      status: 'published',
      lastModified: '2024-01-12',
      views: 2150
    },
    {
      id: '5',
      name: 'منشئ السيرة الذاتية',
      url: '/cv-builder',
      status: 'published',
      lastModified: '2024-01-16',
      views: 5670
    }
  ]);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    siteName: 'مفتاحك',
    siteDescription: 'متجرك الإلكتروني المتخصص في البرامج والتطبيقات',
    contactEmail: 'info@meftahk.com',
    phone: '+966501234567',
    address: 'الرياض, المملكة العربية السعودية',
    socialMedia: {
      facebook: 'https://facebook.com/meftahk',
      twitter: 'https://twitter.com/meftahk',
      instagram: 'https://instagram.com/meftahk',
      linkedin: 'https://linkedin.com/company/meftahk'
    },
    seo: {
      defaultTitle: 'مفتاحك - متجرك الإلكتروني للبرامج والتطبيقات',
      defaultDescription: 'احصل على أفضل البرامج والتطبيقات بأسعار مميزة من مفتاحك',
      defaultKeywords: 'برامج, تطبيقات, مايكروسفت, أدوبي, ويندوز',
      googleAnalytics: 'GA-XXXXXXXXX',
      googleTagManager: 'GTM-XXXXXXX'
    },
    maintenance: {
      enabled: false,
      message: 'الموقع تحت الصيانة حالياً، نعتذر عن أي إزعاج'
    }
  });

  const totalIncome = transactions.filter(t => t.type === 'income' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;
  const connectedIntegrations = integrations.filter(i => i.status === 'connected').length;

  const stats = {
    totalProducts: products.length,
    activeProducts: products.filter(p => p.status === 'active').length,
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    totalUsers: users.length,
    activeUsers: users.filter(u => u.status === 'active').length,
    totalRevenue: totalIncome,
    monthlyRevenue: totalIncome * 0.8,
    totalPages: contentItems.length,
    publishedPages: contentItems.filter(p => p.status === 'published').length,
    totalPageViews: contentItems.reduce((sum, page) => sum + page.views, 0),
    connectedIntegrations,
    totalIntegrations: integrations.length
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleDeletePage = (pageId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الصفحة؟')) {
      setPages(pages.filter(p => p.id !== pageId));
    }
  };

  const handlePreviewPage = (page: Page) => {
    // فتح الصفحة في تبويب جديد للمعاينة
    window.open(page.url, '_blank');
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const handleToggleUserStatus = (userId: string) => {
    setUsers(users.map(user =>
      user.id === userId
        ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' }
        : user
    ));
  };

  const handleTogglePageStatus = (pageId: string) => {
    setPages(pages.map(page =>
      page.id === pageId
        ? { ...page, status: page.status === 'published' ? 'draft' : 'published' }
        : page
    ));
  };

  const handleEditPage = (page: Page) => {
    setSelectedPage(page);
    setShowEditPageModal(true);
  };

  const handleSavePage = (pageData: Page) => {
    // تحديث بيانات الصفحة
    console.log('حفظ بيانات الصفحة:', pageData);
    setShowEditPageModal(false);
    setSelectedPage(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'published': case 'connected': case 'completed': return 'bg-green-100 text-green-800';
      case 'inactive': case 'draft': case 'disconnected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'page': return 'ri-file-text-line';
      case 'post': return 'ri-article-line';
      case 'media': return 'ri-image-line';
      case 'analytics': return 'ri-bar-chart-line';
      case 'marketing': return 'ri-mail-line';
      case 'ecommerce': return 'ri-shopping-cart-line';
      case 'payment': return 'ri-bank-card-line';
      default: return 'ri-file-line';
    }
  };

  const handleEditorAccess = () => {
    router.push('/admin-content-management');
  };

  const navigateToPage = (path: string) => {
    router.push(path);
  };

  // Send WhatsApp message function
  const sendWhatsAppMessage = (customer: Customer) => {
    setSelectedCustomerForWhatsApp(customer);
    setWhatsappMessage('');
    setShowWhatsAppModal(true);
  };

  // Email Templates
  const emailTemplates = {
    renewal: {
      subject: 'تذكير تجديد الاشتراك - {name}',
      message: `عزيزي {name},

نأمل أن تكون بخير. نود تذكيرك بأن اشتراكك في خدماتنا سينتهي في {date}.

للاستمرار في الاستفادة من خدماتنا المميزة، يرجى تجديد اشتراكك الآن والحصول على خصم خاص 20%.

مميزات التجديد المبكر:
✅ خصم 20% على جميع الباقات
✅ دعم فني مجاني لمدة شهر
✅ ترقية مجانية للباقة الأعلى

للتجديد، يرجى زيارة موقعنا أو التواصل معنا مباشرة.

شكراً لثقتكم بنا.

فريق الدعم`
    },
    order: {
      subject: 'تأكيد الطلب #{order} - {name}',
      message: `عزيزي {name},

شكراً لك على ثقتك بخدماتنا.

تفاصيل طلبك:
📦 رقم الطلب: #{order}
📅 تاريخ الطلب: {date}
💰 المبلغ الإجمالي: {totalSpent}

سيتم تسليم طلبك خلال 24 ساعة على البريد الإلكتروني المسجل.

في حالة وجود أي استفسارات، لا تتردد في التواصل معنا.

مع تحياتنا
فريق الدعم`
    },
    offer: {
      subject: 'عرض خاص لك - {name}',
      message: `أهلاً {name},

لديك عرض خاص ومحدود!

🎉 خصم 30% على جميع المنتجات
⏰ العرض ساري حتى نهاية الشهر
🎁 هدية مجانية مع كل طلب

كود الخصم: SAVE30

لا تفوت هذه الفرصة الذهبية!

تسوق الآن واستفد من العرض.

فريق التسويق`
    },
    support: {
      subject: 'نحن هنا لمساعدتك - {name}',
      message: `مرحباً {name},

نتواصل معك للتأكد من رضاك عن خدماتنا.

إذا كان لديك أي:
❓ استفسارات
🔧 مشاكل تقنية  
💡 اقتراحات للتحسين
📞 حاجة للدعم

فريق الدعم الفني متاح 24/7 لخدمتك.

نقدر ثقتك بنا ونسعى دائماً لتقديم أفضل خدمة.

فريق خدمة العملاء`
    }
  };

  // Handle Email Template Selection
  const handleEmailTemplateSelect = (template: keyof typeof emailTemplates) => {
    setSelectedEmailTemplate(template);
    const templateData = emailTemplates[template];
    setEmailSubject(templateData.subject);
    setEmailMessage(templateData.message);
  };

  // Enhanced Add Customer Function with validation and automatic features
  const handleAddCustomer = () => {
    const errors = validateCustomerData(newCustomer);

    if (errors.length > 0) {
      alert('يرجى تصحيح الأخطاء التالية:\n' + errors.join('\n'));
      return;
    }

    const customer: Customer = {
      id: (Date.now()).toString(),
      ...newCustomer,
      lastOrder: '',
      joinDate: new Date().toLocaleDateString('ar-EG'),
      orders: [],
      totalSpent: newCustomer.totalSpent || 0
    };

    setCustomers(prev => [customer, ...prev]);

    // Add to activity log
    const newActivity: Activity = {
      id: Date.now().toString(),
      type: 'customer',
      description: `تم إضافة عميل جديد: ${customer.name} من ${customer.country}`,
      timestamp: new Date().toLocaleString('ar-EG'),
      status: 'مكتمل',
      customerId: customer.id
    };
    setActivities(prev => [newActivity, ...prev]);

    // Schedule birthday message if birth date is provided
    if (customer.birthDate) {
      scheduleBirthdayMessage(customer);
    }

    // Reset form and close modal
    setNewCustomer({
      name: '',
      email: '',
      phone: '',
      whatsapp: '',
      country: 'مصر',
      birthDate: '',
      subscriptionType: '3months',
      subscriptionEnd: '',
      totalSpent: 0,
      status: 'active'
    });
    setShowAddCustomerModal(false);
  };

  // Birthday message scheduling function
  const scheduleBirthdayMessage = (customer: Customer) => {
    const today = new Date();
    const birthDate = new Date(customer.birthDate!);
    const thisYearBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());

    // If birthday has passed this year, schedule for next year
    if (thisYearBirthday < today) {
      thisYearBirthday.setFullYear(today.getFullYear() + 1);
    }

    // Add to activity log for scheduled birthday message
    const birthdayActivity: Activity = {
      id: (Date.now() + 1).toString(),
      type: 'birthday',
      description: `تم جدولة رسالة عيد ميلاد للعميل ${customer.name} في ${thisYearBirthday.toLocaleDateString('ar-EG')}`,
      timestamp: new Date().toLocaleString('ar-EG'),
      status: 'مجدول',
      customerId: customer.id
    };
    setActivities(prev => [birthdayActivity, ...prev]);
  };

  // Automatic order registration function
  const registerOrderAutomatically = (orderData: any) => {
    const { customerEmail, customerName, productName, price, licenseKey } = orderData;

    // Find existing customer or create new one
    let customer = customers.find(c => c.email === customerEmail);

    if (!customer) {
      // Create new customer automatically
      customer = {
        id: Date.now().toString(),
        name: customerName,
        email: customerEmail,
        phone: '',
        whatsapp: '',
        totalSpent: price,
        lastOrder: `ORD-${Date.now()}`,
        subscriptionEnd: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 months from now
        subscriptionType: '3months',
        status: 'active',
        country: 'غير محدد',
        joinDate: new Date().toLocaleDateString('ar-EG'),
        orders: []
      };
      setCustomers(prev => [customer!, ...prev]);
    }

    // Add new order
    const newOrder: CustomerOrder = {
      id: `ORD-${Date.now()}`,
      date: new Date().toLocaleDateString('ar-EG'),
      amount: price,
      products: [productName],
      status: 'completed',
      licenseKey: licenseKey,
      expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    // Update customer
    const updatedCustomer = {
      ...customer,
      totalSpent: customer.totalSpent + price,
      lastOrder: newOrder.id,
      orders: [newOrder, ...customer.orders]
    };

    setCustomers(prev => prev.map(c => c.id === customer!.id ? updatedCustomer : c));

    // Add to activity log
    const orderActivity: Activity = {
      id: Date.now().toString(),
      type: 'order',
      description: `طلب جديد تلقائي: ${productName} للعميل ${customerName} - ${price}$`,
      timestamp: new Date().toLocaleString('ar-EG'),
      status: 'مكتمل',
      customerId: customer.id
    };
    setActivities(prev => [orderActivity, ...prev]);

    // Send automatic confirmation
    sendAutomaticConfirmation(updatedCustomer, newOrder);
  };

  // Automatic confirmation sending
  const sendAutomaticConfirmation = (customer: Customer, order: CustomerOrder) => {
    // Determine preferred contact method
    const hasWhatsApp = customer.whatsapp && customer.whatsapp.trim() !== '';
    const hasEmail = customer.email && customer.email.trim() !== '';

    if (hasWhatsApp) {
      // Send WhatsApp confirmation
      const message = `مرحباً ${customer.name}،\n\nشكراً لك على طلبك الجديد!\n\nتفاصيل الطلب:\n📦 المنتج: ${order.products.join(', ')}\n💰 المبلغ: $${order.amount}\n🔑 مفتاح الترخيص: ${order.licenseKey}\n📅 تاريخ الانتهاء: ${order.expiryDate}\n\nشكراً لثقتك بنا!`;

      // Log WhatsApp activity
      const whatsappActivity: Activity = {
        id: Date.now().toString(),
        type: 'whatsapp',
        description: `تم إرسال تأكيد واتساب تلقائي للعميل ${customer.name}`,
        timestamp: new Date().toLocaleString('ar-EG'),
        status: 'تم الإرسال',
        customerId: customer.id
      };
      setActivities(prev => [whatsappActivity, ...prev]);
    }

    if (hasEmail) {
      // Log email activity
      const emailActivity: Activity = {
        id: Date.now().toString(),
        type: 'email',
        description: `تم إرسال تأكيد إيميل تلقائي للعميل ${customer.name}`,
        timestamp: new Date().toLocaleString('ar-EG'),
        status: 'تم الإرسال',
        customerId: customer.id
      };
      setActivities(prev => [emailActivity, ...prev]);
    }
  };

  // Enhanced WhatsApp sending function
  const handleSendWhatsApp = () => {
    if (!whatsappMessage.trim() || !selectedCustomerForWhatsApp) {
      alert('يرجى اختيار عميل وكتابة رسالة');
      return;
    }

    const customer = selectedCustomerForWhatsApp;
    const message = whatsappMessage
      .replace(/{name}/g, customer.name)
      .replace(/{date}/g, customer.subscriptionEnd || 'قريباً')
      .replace(/{order}/g, customer.lastOrder || 'الأخير');

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${customer.whatsapp.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');

    // Add to activity log with security logging
    const whatsappActivity: Activity = {
      id: Date.now().toString(),
      type: 'whatsapp',
      description: `تم إرسال رسالة واتساب للعميل ${customer.name} - ${whatsappMessage.substring(0, 50)}...`,
      timestamp: new Date().toLocaleString('ar-EG'),
      status: 'تم الإرسال',
      customerId: customer.id
    };
    setActivities(prev => [whatsappActivity, ...prev]);

    setShowWhatsAppModal(false);
    setWhatsappMessage('');
    setSelectedCustomerForWhatsApp(null);
  };

  // Enhanced Email sending function
  const handleSendEmail = () => {
    if (!selectedCustomerForEmail || !emailSubject || !emailMessage) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const customer = selectedCustomerForEmail;

    // Replace variables in email
    let finalSubject = emailSubject
      .replace(/{name}/g, customer.name)
      .replace(/{order}/g, customer.lastOrder || '12345')
      .replace(/{date}/g, customer.subscriptionEnd || new Date().toLocaleDateString('ar-EG'));

    let finalMessage = emailMessage
      .replace(/{name}/g, customer.name)
      .replace(/{date}/g, customer.subscriptionEnd || new Date().toLocaleDateString('ar-EG'))
      .replace(/{order}/g, customer.lastOrder || '12345')
      .replace(/{totalSpent}/g, customer.totalSpent.toString());

    // Create mailto link
    const mailtoLink = `mailto:${customer.email}?subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(finalMessage)}`;

    // Open email client
    window.open(mailtoLink);

    // Add to activity log with security logging
    const emailActivity: Activity = {
      id: Date.now().toString(),
      type: 'email',
      description: `تم إرسال إيميل للعميل ${customer.name} - الموضوع: ${finalSubject}`,
      timestamp: new Date().toLocaleString('ar-EG'),
      status: 'تم الإرسال',
      customerId: customer.id
    };
    setActivities(prev => [emailActivity, ...prev]);

    // Close modal and reset
    setShowEmailModal(false);
    setSelectedCustomerForEmail(null);
    setEmailSubject('');
    setEmailMessage('');
    setSelectedEmailTemplate('');
  };

  // Simulate order function for testing
  const simulateNewOrder = () => {
    const mockOrderData = {
      customerEmail: 'test.customer@example.com',
      customerName: 'عميل تجريبي',
      productName: 'Microsoft Office 365',
      price: 299.99,
      licenseKey: `MSO-${Date.now()}-TEST`
    };

    registerOrderAutomatically(mockOrderData);
    alert('تم محاكاة طلب جديد بنجاح! تحقق من قسم الأنشطة.');
  };

  // Export customers data function
  const exportCustomersData = () => {
    const csvData = customers.map(customer => ({
      'الاسم': customer.name,
      'البريد الإلكتروني': customer.email,
      'الهاتف': customer.phone,
      'الواتساب': customer.whatsapp,
      'الدولة': customer.country,
      'تاريخ الميلاد': customer.birthDate || '',
      'نوع الاشتراك': customer.subscriptionType,
      'تاريخ الانتهاء': customer.subscriptionEnd || '',
      'إجمالي الإنفاق': customer.totalSpent,
      'الحالة': customer.status,
      'تاريخ الانضمام': customer.joinDate,
      'عدد الطلبات': customer.orders.length
    }));

    const csvContent = "data:text/csv;charset=utf-8,"
      + Object.keys(csvData[0]).join(",") + "\n"
      + csvData.map(row => Object.values(row).join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `customers_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Validation function for customer data
  const validateCustomerData = (customer: any) => {
    const errors = [];
    if (!customer.name.trim()) errors.push('الاسم الكامل مطلوب');
    if (!customer.email.trim()) errors.push('البريد الإلكتروني مطلوب');
    if (!customer.phone.trim()) errors.push('رقم الهاتف مطلوب');
    if (!customer.whatsapp.trim()) errors.push('رقم الواتساب مطلوب');
    if (!customer.birthDate) errors.push('تاريخ الميلاد مطلوب');

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (customer.email && !emailRegex.test(customer.email)) {
      errors.push('البريد الإلكتروني غير صحيح');
    }

    return errors;
  };

  // Enhanced CRM Management Section with all required features
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showNotificationSettingsModal, setShowNotificationSettingsModal] = useState(false);

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState({
    email: {
      enabled: true,
      renewalReminders: true,
      securityAlerts: true,
      systemUpdates: false,
      marketingEmails: false,
      dailyReports: true,
      weeklyReports: true,
      monthlyReports: false
    },
    sms: {
      enabled: false,
      renewalReminders: false,
      securityAlerts: true,
      systemUpdates: false,
      emergencyOnly: true
    },
    push: {
      enabled: true,
      renewalReminders: true,
      securityAlerts: true,
      systemUpdates: true,
      newOrders: true,
      newCustomers: true,
      lowStock: true
    },
    whatsapp: {
      enabled: true,
      renewalReminders: true,
      securityAlerts: false,
      marketingMessages: false,
      customerSupport: true
    },
    schedule: {
      workingHours: {
        enabled: true,
        start: '09:00',
        end: '18:00',
        timezone: 'Asia/Riyadh'
      },
      weekends: {
        enabled: false,
        saturday: false,
        sunday: false,
        friday: true
      },
      holidays: {
        enabled: true,
        respectLocalHolidays: true,
        customHolidays: []
      }
    },
    advanced: {
      frequency: {
        immediate: true,
        digest: false,
        digestTime: '08:00'
      },
      priority: {
        high: true,
        medium: true,
        low: false
      },
      channels: {
        autoSelect: true,
        fallback: 'email',
        retryAttempts: 3
      }
    }
  });

  // Schedule data state
  const [schedules, setSchedules] = useState([
    {
      id: '1',
      name: 'نسخة احتياطية يومية',
      type: 'backup',
      frequency: 'daily',
      time: '02:00',
      status: 'active',
      lastRun: '2024-01-15 02:00',
      nextRun: '2024-01-16 02:00',
      description: 'نسخة احتياطية كاملة للنظام'
    },
    {
      id: '2',
      name: 'تقرير مبيعات أسبوعي',
      type: 'report',
      frequency: 'weekly',
      time: '09:00',
      status: 'active',
      lastRun: '2024-01-14 09:00',
      nextRun: '2024-01-21 09:00',
      description: 'تقرير مفصل عن المبيعات الأسبوعية'
    },
    {
      id: '3',
      name: 'صيانة النظام الشهرية',
      type: 'maintenance',
      frequency: 'monthly',
      time: '01:00',
      status: 'inactive',
      lastRun: '2023-12-01 01:00',
      nextRun: '2024-02-01 01:00',
      description: 'صيانة شاملة للنظام وتحديث قاعدة البيانات'
    }
  ]);

  // Notification Settings Functions
  const handleNotificationSettingChange = (category: string, setting: string, value: boolean | string | object) => {
    setNotificationSettings(prev => ({
      ...prev,
      [category]: {
        ...(prev[category as keyof typeof prev] as any),
        [setting]: value
      }
    }));
  };

  const handleWorkingHoursChange = (field: string, value: string) => {
    setNotificationSettings(prev => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        workingHours: {
          ...prev.schedule.workingHours,
          [field]: value
        }
      }
    }));
  };

  const handleWeekendChange = (day: string, value: boolean) => {
    setNotificationSettings(prev => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        weekends: {
          ...prev.schedule.weekends,
          [day]: value
        }
      }
    }));
  };

  const saveNotificationSettings = () => {
    // Add to activity log
    const settingsActivity: Activity = {
      id: Date.now().toString(),
      type: 'customer',
      description: 'تم تحديث إعدادات التنبيهات بنجاح',
      timestamp: new Date().toLocaleString('ar-EG'),
      status: 'مكتمل'
    };
    setActivities(prev => [settingsActivity, ...prev]);

    setShowNotificationSettingsModal(false);
    alert('تم حفظ إعدادات التنبيهات بنجاح!');
  };

  const resetNotificationSettings = () => {
    if (confirm('هل أنت متأكد من إعادة تعيين جميع إعدادات التنبيهات إلى الافتراضية؟')) {
      setNotificationSettings({
        email: {
          enabled: true,
          renewalReminders: true,
          securityAlerts: true,
          systemUpdates: false,
          marketingEmails: false,
          dailyReports: true,
          weeklyReports: true,
          monthlyReports: false
        },
        sms: {
          enabled: false,
          renewalReminders: false,
          securityAlerts: true,
          systemUpdates: false,
          emergencyOnly: true
        },
        push: {
          enabled: true,
          renewalReminders: true,
          securityAlerts: true,
          systemUpdates: true,
          newOrders: true,
          newCustomers: true,
          lowStock: true
        },
        whatsapp: {
          enabled: true,
          renewalReminders: true,
          securityAlerts: false,
          marketingMessages: false,
          customerSupport: true
        },
        schedule: {
          workingHours: {
            enabled: true,
            start: '09:00',
            end: '18:00',
            timezone: 'Asia/Riyadh'
          },
          weekends: {
            enabled: false,
            saturday: false,
            sunday: false,
            friday: true
          },
          holidays: {
            enabled: true,
            respectLocalHolidays: true,
            customHolidays: []
          }
        },
        advanced: {
          frequency: {
            immediate: true,
            digest: false,
            digestTime: '08:00'
          },
          priority: {
            high: true,
            medium: true,
            low: false
          },
          channels: {
            autoSelect: true,
            fallback: 'email',
            retryAttempts: 3
          }
        }
      });
    }
  };

  // Handle backup creation function
  const handleCreateBackup = (type: 'full' | 'database' | 'files' | 'settings') => {
    const backupTypes: Record<'full' | 'database' | 'files' | 'settings', string> = {
      full: 'نسخة احتياطية كاملة',
      database: 'نسخة قاعدة البيانات',
      files: 'نسخة الملفات والوسائط',
      settings: 'نسخة الإعدادات'
    };

    const newBackup: BackupItem = {
      id: (Date.now()).toString(),
      name: `${backupTypes[type]} - ${new Date().toLocaleDateString('ar-EG')}`,
      type: type,
      size: type === 'full' ? '2.8 GB' :
        type === 'database' ? '520 MB' :
          type === 'files' ? '1.9 GB' : '45 MB',
      date: new Date().toLocaleString('ar-EG'),
      status: 'in_progress'
    };

    setBackups(prev => [newBackup, ...prev]);

    // Simulate backup completion
    setTimeout(() => {
      setBackups(prev => prev.map(backup =>
        backup.id === newBackup.id
          ? { ...backup, status: 'completed' as const }
          : backup
      ));

      // Add to activity log
      const backupActivity: Activity = {
        id: Date.now().toString(),
        type: 'customer',
        description: `تم إنشاء ${backupTypes[type]} بنجاح - ${newBackup.size}`,
        timestamp: new Date().toLocaleString('ar-EG'),
        status: 'مكتمل'
      };
      setActivities(prev => [backupActivity, ...prev]);

      alert(`تم إنشاء ${backupTypes[type]} بنجاح!`);
    }, 3000);

    setShowBackupModal(false);
  };

  // Schedule management functions
  const handleScheduleTask = (taskData: any) => {
    const newSchedule = {
      id: Date.now().toString(),
      name: taskData.name,
      type: taskData.type,
      frequency: taskData.frequency,
      time: taskData.time,
      status: 'active',
      lastRun: 'لم يتم التشغيل بعد',
      nextRun: calculateNextRun(taskData.frequency, taskData.time),
      description: taskData.description || ''
    };

    setSchedules(prev => [newSchedule, ...prev]);

    // Add to activity log
    const scheduleActivity: Activity = {
      id: Date.now().toString(),
      type: 'customer',
      description: `تم جدولة مهمة جديدة: ${taskData.name} - ${taskData.frequency === 'daily' ? 'يومياً' : taskData.frequency === 'weekly' ? 'أسبوعياً' : 'شهرياً'}`,
      timestamp: new Date().toLocaleString('ar-EG'),
      status: 'مكتمل'
    };
    setActivities(prev => [scheduleActivity, ...prev]);

    alert('تم إضافة المهمة المجدولة بنجاح!');
  };

  const toggleScheduleStatus = (scheduleId: string) => {
    setSchedules(prev => prev.map(schedule =>
      schedule.id === scheduleId
        ? { ...schedule, status: schedule.status === 'active' ? 'inactive' : 'active' }
        : schedule
    ));
  };

  const deleteSchedule = (scheduleId: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المهمة المجدولة؟')) {
      setSchedules(prev => prev.filter(schedule => schedule.id !== scheduleId));
    }
  };

  const calculateNextRun = (frequency: string, time: string) => {
    const now = new Date();
    const nextRun = new Date();

    const [hours, minutes] = time.split(':').map(Number);
    nextRun.setHours(hours, minutes, 0, 0);

    if (frequency === 'daily') {
      if (nextRun <= now) {
        nextRun.setDate(nextRun.getDate() + 1);
      }
    } else if (frequency === 'weekly') {
      nextRun.setDate(nextRun.getDate() + (7 - nextRun.getDay()));
    } else if (frequency === 'monthly') {
      nextRun.setMonth(nextRun.getMonth() + 1, 1);
    }

    return nextRun.toLocaleString('ar-EG');
  };

  const renderCRMManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-gray-900">نظام إدارة العملاء (CRM) المتكامل</h3>
        <button
          onClick={() => setShowAddCustomerModal(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap"
        >
          <i className="ri-user-add-line text-xl"></i>
          إضافة عميل جديد
        </button>
      </div>

      {/* Enhanced CRM Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">إجمالي العملاء</p>
              <p className="text-3xl font-bold">{customers.length}</p>
              <p className="text-blue-100 text-sm">نشط: {customers.filter(c => c.status === 'active').length}</p>
            </div>
            <i className="ri-user-line text-4xl text-blue-200"></i>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">تجديدات معلقة</p>
              <p className="text-3xl font-bold">{customers.filter(c => c.status === 'pending_renewal').length}</p>
              <p className="text-orange-100 text-sm">يحتاج متابعة</p>
            </div>
            <i className="ri-time-line text-4xl text-orange-200"></i>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">طلبات اليوم</p>
              <p className="text-3xl font-bold">47 <span className="text-sm text-green-200">+8</span></p>
            </div>
            <i className="ri-shopping-cart-line text-4xl text-green-200"></i>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">متوسط قيمة الطلب</p>
              <p className="text-3xl font-bold">$89 <span className="text-sm text-purple-200">+15%</span></p>
            </div>
            <i className="ri-money-dollar-circle-line text-4xl text-purple-200"></i>
          </div>
        </div>
      </div>

      {/* Enhanced Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h4 className="text-xl font-bold text-gray-900 mb-4">إجراءات سريعة</h4>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <button
            onClick={() => setShowWhatsAppModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap"
          >
            <i className="ri-whatsapp-line text-xl"></i>
            إرسال رسائل واتساب
          </button>

          <button
            onClick={() => setShowEmailModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap"
          >
            <i className="ri-mail-line text-xl"></i>
            إرسال إيميلات
          </button>

          <button
            onClick={exportCustomersData}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap"
          >
            <i className="ri-file-download-line text-xl"></i>
            تصدير البيانات
          </button>

          <button
            onClick={simulateNewOrder}
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap"
          >
            <i className="ri-play-circle-line text-xl"></i>
            محاكاة طلب جديد
          </button>

          <button
            onClick={() => setShowBackupModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap"
          >
            <i className="ri-add-line text-xl"></i>
            إنشاء نسخة احتياطية
          </button>
        </div>
      </div>

      {/* Enhanced Customers Table */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h4 className="text-xl font-bold text-gray-900">قائمة العملاء</h4>
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="البحث عن عميل..."
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8">
                <option>جميع الحالات</option>
                <option>نشط</option>
                <option>ينتهي قريباً</option>
                <option>منتهي</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">العميل</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">الدولة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">نوع الاشتراك</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">تاريخ الانتهاء</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">إجمالي الإنفاق</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-semibold text-gray-900">{customer.name}</div>
                      <div className="text-sm text-gray-500">{customer.email}</div>
                      <div className="text-sm text-gray-500">{customer.phone}</div>
                      {customer.birthDate && (
                        <div className="text-xs text-purple-600">🎂 {customer.birthDate}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-2xl">
                      {customer.country === 'مصر' && '🇪🇬'}
                      {customer.country === 'السعودية' && '🇸🇦'}
                      {customer.country === 'الإمارات' && '🇦🇪'}
                      {customer.country === 'الكويت' && '🇰🇼'}
                      {customer.country === 'قطر' && '🇶🇦'}
                      {customer.country === 'البحرين' && '🇧🇭'}
                      {customer.country === 'عمان' && '🇴🇲'}
                      {customer.country === 'الأردن' && '🇯🇴'}
                      {customer.country === 'لبنان' && '🇱🇧'}
                    </span>
                    <span className="mr-2 text-sm text-gray-600">{customer.country}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {customer.subscriptionType === '1month' && 'شهر واحد'}
                    {customer.subscriptionType === '3months' && '3 شهور'}
                    {customer.subscriptionType === '6months' && '6 شهور'}
                    {customer.subscriptionType === '1year' && 'سنة كاملة'}
                    {customer.subscriptionType === 'lifetime' && 'مدى الحياة'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{customer.subscriptionEnd}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-green-600">${customer.totalSpent}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${customer.status === 'active' ? 'bg-green-100 text-green-800' :
                      customer.status === 'pending_renewal' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                      {customer.status === 'active' ? 'نشط' :
                        customer.status === 'pending_renewal' ? 'تجديد معلق' : 'منتهي'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedCustomerForWhatsApp(customer);
                          setShowWhatsAppModal(true);
                        }}
                        className="w-8 h-8 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center justify-center transition-colors"
                        title="واتساب"
                      >
                        <i className="ri-whatsapp-line text-sm"></i>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedCustomerForEmail(customer);
                          setShowEmailModal(true);
                        }}
                        className="w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center transition-colors"
                        title="إيميل"
                      >
                        <i className="ri-mail-line text-sm"></i>
                      </button>
                      <button
                        onClick={() => window.open(`tel:${customer.phone}`)}
                        className="w-8 h-8 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center justify-center transition-colors"
                        title="اتصال"
                      >
                        <i className="ri-phone-line text-sm"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Log Section */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h4 className="text-xl font-bold text-gray-900">سجل الأنشطة</h4>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {activities.map((activity) => (
            <div key={activity.id} className="p-4 border-b border-gray-100 hover:bg-gray-50">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${activity.type === 'whatsapp' ? 'bg-green-100' :
                  activity.type === 'email' ? 'bg-blue-100' :
                    activity.type === 'order' ? 'bg-purple-100' :
                      activity.type === 'customer' ? 'bg-orange-100' :
                        activity.type === 'birthday' ? 'bg-pink-100' :
                          'bg-gray-100'
                  }`}>
                  <i className={`${activity.type === 'whatsapp' ? 'ri-whatsapp-line text-green-600' :
                    activity.type === 'email' ? 'ri-mail-line text-blue-600' :
                      activity.type === 'order' ? 'ri-shopping-cart-line text-purple-600' :
                        activity.type === 'customer' ? 'ri-user-add-line text-orange-600' :
                          activity.type === 'birthday' ? 'ri-cake-line text-pink-600' :
                            'ri-information-line text-gray-600'
                    } text-sm`}></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{activity.description}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-gray-500">{activity.timestamp}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${activity.status === 'مكتمل' || activity.status === 'تم الإرسال' ? 'bg-green-100 text-green-800' :
                      activity.status === 'مجدول' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                      {activity.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Dashboard Render Function
  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Welcome Section for Egyptian/Arab Market */}
      <div className="bg-gradient-to-r from-green-600 via-white to-red-600 rounded-xl p-8 text-center">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg p-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">مرحباً بك في لوحة التحكم الشاملة المطورة</h2>
          <p className="text-lg text-gray-600 mb-4">إدارة متكاملة مع نظام CRM وإدارة الفريق والنسخ الاحتياطي</p>
          <div className="flex justify-center items-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <i className="ri-map-pin-line text-green-600"></i>
              <span>مصر - السعودية - الإمارات</span>
            </div>
            <div className="flex items-center gap-2">
              <i className="ri-shield-check-line text-blue-600"></i>
              <span>نظام أمان متقدم</span>
            </div>
            <div className="flex items-center gap-2">
              <i className="ri-customer-service-line text-red-600"></i>
              <span>نظام CRM متكامل</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">إجمالي العملاء</p>
              <p className="text-3xl font-bold">{customers.length}</p>
              <p className="text-blue-100 text-sm">نشط: {customers.filter(c => c.status === 'active').length}</p>
            </div>
            <i className="ri-user-heart-line text-4xl text-blue-200"></i>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">التجديدات المعلقة</p>
              <p className="text-3xl font-bold">{customers.filter(c => c.status === 'pending_renewal').length}</p>
              <p className="text-green-100 text-sm">يحتاج متابعة</p>
            </div>
            <i className="ri-refresh-line text-4xl text-green-200"></i>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">فريق العمل</p>
              <p className="text-3xl font-bold">{teamMembers.length}</p>
              <p className="text-purple-100 text-sm">نشط: {teamMembers.filter(t => t.status === 'active').length}</p>
            </div>
            <i className="ri-team-line text-4xl text-purple-200"></i>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">التنبيهات</p>
              <p className="text-3xl font-bold">{notifications.filter(n => !n.read).length}</p>
              <p className="text-orange-100 text-sm">غير مقروءة</p>
            </div>
            <i className="ri-notification-line text-4xl text-orange-200"></i>
          </div>
        </div>

        <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-teal-100 text-sm">النسخ الاحتياطية</p>
              <p className="text-3xl font-bold">{backups.filter(b => b.status === 'completed').length}</p>
              <p className="text-teal-100 text-sm">مكتملة</p>
            </div>
            <i className="ri-database-line text-4xl text-teal-200"></i>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">الإجراءات السريعة المطورة</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setActiveTab('team')}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2"
          >
            <i className="ri-team-line text-xl"></i>
            إدارة الفريق
          </button>
          <button
            onClick={() => setActiveTab('crm')}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2"
          >
            <i className="ri-customer-service-line text-xl"></i>
            نظام CRM
          </button>
          <button
            onClick={() => setActiveTab('backup')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2"
          >
            <i className="ri-database-line text-xl"></i>
            النسخ الاحتياطي
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2"
          >
            <i className="ri-notification-line text-xl"></i>
            التنبيهات
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {notifications.filter(n => !n.read).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Regional Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-3">
            <i className="ri-map-pin-line text-green-600"></i>
            الأداء حسب المنطقة
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-6 bg-red-600 rounded"></div>
                <span className="font-semibold">مصر</span>
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">45%</p>
                <p className="text-sm text-gray-600">من المبيعات</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-6 bg-green-600 rounded"></div>
                <span className="font-semibold">السعودية</span>
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">35%</p>
                <p className="text-sm text-gray-600">من المبيعات</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-6 bg-red-600 rounded"></div>
                <span className="font-semibold">الإمارات</span>
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">20%</p>
                <p className="text-sm text-gray-600">من المبيعات</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-3">
            <i className="ri-links-line text-blue-600"></i>
            حالة التكاملات
          </h3>
          <div className="space-y-3">
            {integrations.slice(0, 4).map(integration => (
              <div key={integration.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <i className={`${getTypeIcon(integration.type)} text-xl text-blue-600`}></i>
                  <span className="font-semibold text-gray-800">{integration.name}</span>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${getStatusColor(integration.status)}`}>
                  {integration.status === 'connected' ? 'متصل' :
                    integration.status === 'error' ? 'خطأ' : 'غير متصل'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-3">
            <i className="ri-article-line text-purple-600"></i>
            أحدث المحتوى
          </h3>
          <div className="space-y-3">
            {contentItems.slice(0, 4).map(content => (
              <div key={content.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">{content.title}</p>
                  <p className="text-sm text-gray-600">{content.type === 'page' ? 'صفحة' : 'مقال'}</p>
                </div>
                <div className="text-left">
                  <p className="text-sm text-gray-600">{content.views.toLocaleString()}</p>
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(content.status)}`}>
                    {content.status === 'published' ? 'منشور' : 'مسودة'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Content Management Section
  const renderContentManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">إدارة المحتوى المتقدمة</h2>
        <div className="flex gap-3">
          <button
            onClick={() => openContentEditor()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
          >
            <i className="ri-add-line text-xl"></i>
            إضافة محتوى جديد
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">العنوان</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">النوع</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الحالة</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">المؤلف</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">المشاهدات</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">آخر تعديل</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {contentItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <i className={`${getTypeIcon(item.type)} text-xl text-blue-600`}></i>
                      <span className="font-semibold text-gray-800">{item.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {item.type === 'page' ? 'صفحة' : item.type === 'post' ? 'مقال' : 'وسائط'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(item.status)}`}>
                      {item.status === 'published' ? 'منشور' :
                        item.status === 'draft' ? 'مسودة' :
                          item.status === 'scheduled' ? 'مجدول' : 'مؤرشف'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{item.author}</td>
                  <td className="px-6 py-4 text-gray-700">{item.views.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-700">{item.lastModified}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openContentEditor(item)}
                        className="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded-lg transition-all duration-300"
                        title="تعديل"
                      >
                        <i className="ri-edit-line text-lg"></i>
                      </button>
                      <button
                        className="bg-green-100 hover:bg-green-200 text-green-600 p-2 rounded-lg transition-all duration-300"
                        title="معاينة"
                      >
                        <i className="ri-eye-line text-lg"></i>
                      </button>
                      <button
                        className="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded-lg transition-all duration-300"
                        title="حذف"
                      >
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Financial Reports Section
  const renderFinancialReports = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">التقارير المالية الشاملة</h2>
        <div className="flex gap-3">
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 pr-8">
            <option>هذا الشهر</option>
            <option>الشهر الماضي</option>
            <option>هذا الربع</option>
            <option>هذا العام</option>
          </select>
          <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300">
            <i className="ri-download-line text-xl"></i>
            تصدير التقرير
          </button>
        </div>
      </div>

      {/* Financial Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">إجمالي الإيرادات</p>
              <p className="text-3xl font-bold text-green-600">${totalIncome.toFixed(2)}</p>
              <p className="text-sm text-green-600">↑ +12.5%</p>
            </div>
            <i className="ri-money-dollar-circle-line text-4xl text-green-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">إجمالي المصروفات</p>
              <p className="text-3xl font-bold text-red-600">${totalExpenses.toFixed(2)}</p>
              <p className="text-sm text-red-600">↑ +3.2%</p>
            </div>
            <i className="ri-money-dollar-circle-line text-4xl text-red-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">صافي الربح</p>
              <p className="text-3xl font-bold text-blue-600">${netProfit.toFixed(2)}</p>
              <p className="text-sm text-green-600">↑ +15.8%</p>
            </div>
            <i className="ri-line-chart-line text-4xl text-blue-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">معدل النمو</p>
              <p className="text-3xl font-bold text-yellow-600">18.5%</p>
              <p className="text-sm text-gray-600">شهرياً</p>
            </div>
            <i className="ri-trending-up-line text-4xl text-yellow-500"></i>
          </div>
        </div>
      </div>

      {/* Regional Financial Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <i className="ri-map-pin-line text-green-500"></i>
            الإيرادات حسب المنطقة
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-6 bg-red-600 rounded"></div>
                <span className="font-semibold">مصر</span>
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">${(totalIncome * 0.45).toFixed(2)}</p>
                <p className="text-sm text-gray-600">45% من الإيرادات</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-6 bg-green-600 rounded"></div>
                <span className="font-semibold">السعودية</span>
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">${(totalIncome * 0.35).toFixed(2)}</p>
                <p className="text-sm text-gray-600">35% من الإيرادات</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-6 bg-red-600 rounded"></div>
                <span className="font-semibold">الإمارات</span>
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">${(totalIncome * 0.20).toFixed(2)}</p>
                <p className="text-sm text-gray-600">20% من الإيرادات</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <i className="ri-exchange-line text-purple-500"></i>
            آخر المعاملات
          </h3>
          <div className="space-y-3">
            {transactions.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">{transaction.description}</p>
                  <p className="text-sm text-gray-600">{transaction.date}</p>
                </div>
                <div className="text-left">
                  <p className={`font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                    {transaction.type === 'income' ? '+' : '-'}${transaction.amount}
                  </p>
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(transaction.status)}`}>
                    {transaction.status === 'completed' ? 'مكتملة' :
                      transaction.status === 'pending' ? 'معلقة' : 'ملغية'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Analytics Dashboard Section
  const renderAnalyticsDashboard = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">لوحة التحليلات المتقدمة</h2>
        <div className="flex gap-3">
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-8">
            <option>آخر 7 أيام</option>
            <option>آخر 30 يوم</option>
            <option>آخر 90 يوم</option>
            <option>هذا العام</option>
          </select>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300">
            <i className="ri-download-line text-xl"></i>
            تصدير التقرير
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">إجمالي الزوار</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">125,847</p>
              <div className="flex items-center mt-2">
                <span className="text-sm font-medium text-green-600">
                  <i className="ri-arrow-up-line ml-1"></i>
                  +12.5%
                </span>
                <span className="text-sm text-gray-500 mr-2">من الفترة السابقة</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <i className="ri-user-line text-2xl text-white"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">معدل التحويل</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">3.24%</p>
              <div className="flex items-center mt-2">
                <span className="text-sm font-medium text-green-600">
                  <i className="ri-arrow-up-line ml-1"></i>
                  +0.8%
                </span>
                <span className="text-sm text-gray-500 mr-2">من الفترة السابقة</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <i className="ri-exchange-line text-2xl text-white"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">الإيرادات</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">$45,892</p>
              <div className="flex items-center mt-2">
                <span className="text-sm font-medium text-green-600">
                  <i className="ri-arrow-up-line ml-1"></i>
                  +18.2%
                </span>
                <span className="text-sm text-gray-500 mr-2">من الفترة السابقة</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
              <i className="ri-money-dollar-circle-line text-2xl text-white"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">معدل الارتداد</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">42.1%</p>
              <div className="flex items-center mt-2">
                <span className="text-sm font-medium text-red-600">
                  <i className="ri-arrow-down-line ml-1"></i>
                  -5.3%
                </span>
                <span className="text-sm text-gray-500 mr-2">من الفترة السابقة</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center">
              <i className="ri-arrow-go-back-line text-2xl text-white"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Regional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">الزوار حسب المنطقة</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full ml-3"></div>
                <span className="text-sm font-medium text-gray-900">مصر</span>
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900">56,630</p>
                <p className="text-xs text-gray-500">45%</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full ml-3"></div>
                <span className="text-sm font-medium text-gray-900">السعودية</span>
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900">44,046</p>
                <p className="text-xs text-gray-500">35%</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full ml-3"></div>
                <span className="text-sm font-medium text-gray-900">الإمارات</span>
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900">25,169</p>
                <p className="text-xs text-gray-500">20%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">أهم الصفحات</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">/home</p>
                <p className="text-xs text-gray-500">15,420 مشاهدة</p>
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-500">ارتداد: 35%</p>
                <p className="text-xs text-gray-500">وقت: 2:45</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">/products</p>
                <p className="text-xs text-gray-500">12,350 مشاهدة</p>
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-500">ارتداد: 42%</p>
                <p className="text-xs text-gray-500">وقت: 3:12</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">/about</p>
                <p className="text-xs text-gray-500">8,940 مشاهدة</p>
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-500">ارتداد: 28%</p>
                <p className="text-xs text-gray-500">وقت: 1:58</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">النشاط المباشر</h3>
          <div className="flex items-center text-green-600">
            <div className="w-2 h-2 bg-green-500 rounded-full ml-2 animate-pulse"></div>
            <span className="text-sm font-medium">مباشر</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">1,247</p>
            <p className="text-sm text-gray-600">زوار نشطون الآن</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">89</p>
            <p className="text-sm text-gray-600">صفحات يتم عرضها/دقيقة</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">12</p>
            <p className="text-sm text-gray-600">تحويلات في آخر ساعة</p>
          </div>
        </div>
      </div>
    </div>
  );

  // API Management Section
  const renderApiManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">إدارة API المتقدمة</h2>
        <div className="flex gap-3">
          <div className="bg-green-50 px-4 py-2 rounded-lg">
            <span className="text-green-600 font-semibold">15</span>
            <span className="text-green-600 text-sm mr-2">API نشط</span>
          </div>
          <div className="bg-blue-50 px-4 py-2 rounded-lg">
            <span className="text-blue-600 font-semibold">1,247</span>
            <span className="text-blue-600 text-sm mr-2">طلب/دقيقة</span>
          </div>
        </div>
      </div>

      {/* Real-time API Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <i className="ri-links-line text-blue-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">الاتصالات النشطة</p>
              <p className="text-2xl font-bold text-gray-900">42</p>
              <div className="flex items-center mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse ml-2"></div>
                <span className="text-xs text-green-600">مباشر</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <i className="ri-speed-line text-green-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">الطلبات/دقيقة</p>
              <p className="text-2xl font-bold text-gray-900">1,247</p>
              <p className="text-xs text-green-600">+12% من الساعة الماضية</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100">
              <i className="ri-error-warning-line text-red-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">معدل الأخطاء</p>
              <p className="text-2xl font-bold text-gray-900">2.1%</p>
              <p className="text-xs text-red-600">-2% من الأمس</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100">
              <i className="ri-time-line text-yellow-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">متوسط الاستجابة</p>
              <p className="text-2xl font-bold text-gray-900">245ms</p>
              <p className="text-xs text-yellow-600">ضمن المعدل الطبيعي</p>
            </div>
          </div>
        </div>
      </div>

      {/* API Endpoints Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">نقاط النهاية API</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  اسم API
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المسار
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الطريقة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  حد الطلبات
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الحالة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="p-2 rounded-lg bg-blue-100">
                      <i className="ri-code-line text-blue-600"></i>
                    </div>
                    <div className="mr-3">
                      <div className="text-sm font-medium text-gray-900">User Management</div>
                      <div className="text-sm text-gray-500">إدارة المستخدمين</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 font-mono">/api/users</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    GET
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  1000/دقيقة
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2 space-x-reverse">
                    <button className="text-blue-600 hover:text-blue-900 whitespace-nowrap">
                      <i className="ri-bar-chart-line ml-1"></i>
                      التحليلات
                    </button>
                    <button className="text-green-600 hover:text-green-900 whitespace-nowrap">
                      <i className="ri-settings-line ml-1"></i>
                      إعدادات
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="p-2 rounded-lg bg-green-100">
                      <i className="ri-shopping-cart-line text-green-600"></i>
                    </div>
                    <div className="mr-3">
                      <div className="text-sm font-medium text-gray-900">Product Management</div>
                      <div className="text-sm text-gray-500">إدارة المنتجات</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 font-mono">/api/products</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                    POST
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  500/دقيقة
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2 space-x-reverse">
                    <button className="text-blue-600 hover:text-blue-900 whitespace-nowrap">
                      <i className="ri-bar-chart-line ml-1"></i>
                      التحليلات
                    </button>
                    <button className="text-green-600 hover:text-green-900 whitespace-nowrap">
                      <i className="ri-settings-line ml-1"></i>
                      إعدادات
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Alerts */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">تنبيهات الأمان</h3>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-center p-4 bg-yellow-50 rounded-lg">
              <i className="ri-alert-line text-yellow-600 text-xl ml-3"></i>
              <div>
                <h4 className="text-sm font-medium text-yellow-800">محاولة وصول مشبوهة</h4>
                <p className="text-sm text-yellow-700">تم اكتشاف محاولات وصول من IP: 192.168.1.100 - منذ 5 دقائق</p>
              </div>
              <button className="mr-auto text-yellow-600 hover:text-yellow-800">
                <i className="ri-close-line"></i>
              </button>
            </div>

            <div className="flex items-center p-4 bg-green-50 rounded-lg">
              <i className="ri-check-line text-green-600 text-xl ml-3"></i>
              <div>
                <h4 className="text-sm font-medium text-green-800">تحديث أمني</h4>
                <p className="text-sm text-green-700">تم تطبيق التحديث الأمني الجديد بنجاح - منذ 30 دقيقة</p>
              </div>
              <button className="mr-auto text-green-600 hover:text-green-800">
                <i className="ri-close-line"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Products Render Function
  const renderProducts = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">إدارة المنتجات</h2>
        <button
          onClick={() => setShowAddProduct(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
        >
          <i className="ri-add-line text-xl"></i>
          إضافة منتج جديد
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">المنتج</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الفئة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">السعر</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">المخزون</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map(product => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded-lg" />
                      <div>
                        <p className="font-semibold text-gray-800">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.description?.substring(0, 50)}...</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{product.category}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">${product.price}</td>
                  <td className="px-6 py-4 text-gray-700">{product.stock}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(product.status)}`}>
                      {product.status === 'active' ? 'نشط' : 'غير نشط'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50"
                      >
                        <i className="ri-edit-line text-lg"></i>
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50"
                      >
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Orders Render Function
  const renderOrders = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">إدارة الطلبات</h2>
        <div className="flex items-center gap-4">
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-8">
            <option>جميع الطلبات</option>
            <option>معلق</option>
            <option>قيد المعالجة</option>
            <option>تم الشحن</option>
            <option>تم التسليم</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">رقم الطلب</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">العميل</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">المبلغ</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-semibold text-gray-800">{order.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-gray-800">{order.customer}</p>
                      <p className="text-sm text-gray-600">{order.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{order.date}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">${order.total}</td>
                  <td className="px-6 py-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                      className={`px-3 py-1 rounded-full text-sm border-0 ${getStatusColor(order.status)} pr-8`}
                    >
                      <option value="pending">معلق</option>
                      <option value="processing">قيد المعالجة</option>
                      <option value="shipped">تم الشحن</option>
                      <option value="delivered">تم التسليم</option>
                      <option value="cancelled">ملغي</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50"
                    >
                      <i className="ri-eye-line text-lg"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Users Render Function
  const renderUsers = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">إدارة المستخدمين</h2>
        <button
          onClick={() => setShowAddUser(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
        >
          <i className="ri-user-add-line text-xl"></i>
          إضافة مستخدم جديد
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">المستخدم</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الدور</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">تاريخ الانضمام</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الطلبات</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-gray-800">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                      {user.role === 'admin' ? 'مدير' : 'عميل'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{user.joinDate}</td>
                  <td className="px-6 py-4 text-gray-700">{user.orders}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleUserStatus(user.id)}
                      className={`px-3 py-1 rounded-full text-sm ${getStatusColor(user.status)}`}
                    >
                      {user.status === 'active' ? 'نشط' : 'غير نشط'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50">
                        <i className="ri-edit-line text-lg"></i>
                      </button>
                      <button className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50">
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Pages Render Function
  const renderPages = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">إدارة الصفحات</h2>
        <button
          onClick={() => setShowAddPage(true)}
          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
        >
          <i className="ri-file-add-line text-xl"></i>
          إضافة صفحة جديدة
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">اسم الصفحة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الرابط</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">المشاهدات</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">آخر تعديل</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pages.map(page => (
                <tr key={page.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-semibold text-gray-800">{page.name}</td>
                  <td className="px-6 py-4 text-gray-700">{page.url}</td>
                  <td className="px-6 py-4 text-gray-700">{page.views.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-700">{page.lastModified}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleTogglePageStatus(page.id)}
                      className={`px-3 py-1 rounded-full text-sm ${getStatusColor(page.status)}`}
                    >
                      {page.status === 'published' ? 'منشور' : 'مسودة'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditPage(page)}
                        className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50"
                      >
                        <i className="ri-edit-line text-lg"></i>
                      </button>
                      <button
                        onClick={() => handlePreviewPage(page)}
                        className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50"
                      >
                        <i className="ri-eye-line text-lg"></i>
                      </button>
                      <button
                        onClick={() => handleDeletePage(page.id)}
                        className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50"
                      >
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Analytics Render Function
  const renderAnalytics = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">التقارير والإحصائيات</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">إحصائيات المبيعات</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">إجمالي المبيعات</span>
              <span className="font-semibold">${stats.totalRevenue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">المبيعات الشهرية</span>
              <span className="font-semibold">${stats.monthlyRevenue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">متوسط قيمة الطلب</span>
              <span className="font-semibold">${(stats.totalRevenue / stats.totalOrders).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">إحصائيات الصفحات</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">إجمالي المشاهدات</span>
              <span className="font-semibold">{stats.totalPageViews.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">الصفحات المنشورة</span>
              <span className="font-semibold">{stats.publishedPages}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">متوسط المشاهدات</span>
              <span className="font-semibold">{Math.round(stats.totalPageViews / stats.totalPages).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">إحصائيات المستخدمين</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">إجمالي المستخدمين</span>
              <span className="font-semibold">{stats.totalUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">المستخدمين النشطين</span>
              <span className="font-semibold">{stats.activeUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">معدل النشاط</span>
              <span className="font-semibold">{Math.round((stats.activeUsers / stats.totalUsers) * 100)}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">الصفحات الأكثر زيارة</h3>
        <div className="space-y-3">
          {pages.sort((a, b) => b.views - a.views).slice(0, 5).map(page => (
            <div key={page.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold text-gray-800">{page.name}</p>
                <p className="text-sm text-gray-600">{page.url}</p>
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">{page.views.toLocaleString()}</p>
                <p className="text-sm text-gray-600">مشاهدة</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Settings Render Function
  const renderSettings = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">إعدادات الموقع و SEO</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">الإعدادات العامة</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">اسم الموقع</label>
              <input
                type="text"
                value={siteSettings.siteName}
                onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">وصف الموقع</label>
              <textarea
                value={siteSettings.siteDescription}
                onChange={(e) => setSiteSettings({ ...siteSettings, siteDescription: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">البريد الإلكتروني</label>
              <input
                type="email"
                value={siteSettings.contactEmail}
                onChange={(e) => setSiteSettings({ ...siteSettings, contactEmail: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">إعدادات SEO</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">العنوان الافتراضي</label>
              <input
                type="text"
                value={siteSettings.seo.defaultTitle}
                onChange={(e) => setSiteSettings({
                  ...siteSettings,
                  seo: { ...siteSettings.seo, defaultTitle: e.target.value }
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">الوصف الافتراضي</label>
              <textarea
                value={siteSettings.seo.defaultDescription}
                onChange={(e) => setSiteSettings({
                  ...siteSettings,
                  seo: { ...siteSettings.seo, defaultDescription: e.target.value }
                })}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">الكلمات المفتاحية</label>
              <input
                type="text"
                value={siteSettings.seo.defaultKeywords}
                onChange={(e) => setSiteSettings({
                  ...siteSettings,
                  seo: { ...siteSettings.seo, defaultKeywords: e.target.value }
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">وضع الصيانة</h3>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={siteSettings.maintenance.enabled}
              onChange={(e) => setSiteSettings({
                ...siteSettings,
                maintenance: { ...siteSettings.maintenance, enabled: e.target.checked }
              })}
              className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-lg font-semibold text-gray-700">تفعيل وضع الصيانة</span>
          </label>
        </div>
        {siteSettings.maintenance.enabled && (
          <div className="mt-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">رسالة الصيانة</label>
            <textarea
              value={siteSettings.maintenance.message}
              onChange={(e) => setSiteSettings({
                ...siteSettings,
                maintenance: { ...siteSettings.maintenance, message: e.target.value }
              })}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300">
          حفظ الإعدادات
        </button>
      </div>
    </div>
  );

  // Team Management Section
  const renderTeamManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">إدارة فريق العمل</h2>
        <button
          onClick={() => setShowTeamModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
        >
          <i className="ri-user-add-line text-xl"></i>
          إضافة عضو جديد
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-full bg-purple-100">
              <i className="ri-admin-line text-purple-600 text-xl"></i>
            </div>
            <span className="text-2xl font-bold text-gray-900">{teamMembers.filter(t => t.role === 'manager').length}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">المديرين</h3>
          <p className="text-gray-600">صلاحيات كاملة</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-full bg-blue-100">
              <i className="ri-megaphone-line text-blue-600 text-xl"></i>
            </div>
            <span className="text-2xl font-bold text-gray-900">{teamMembers.filter(t => t.role === 'marketing').length}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">فريق التسويق</h3>
          <p className="text-gray-600">المحتوى والحملات</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-full bg-green-100">
              <i className="ri-customer-service-2-line text-green-600 text-xl"></i>
            </div>
            <span className="text-2xl font-bold text-gray-900">{teamMembers.filter(t => t.role === 'support').length}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">خدمة العملاء</h3>
          <p className="text-gray-600">الدعم والمساعدة</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-full bg-orange-100">
              <i className="ri-user-star-line text-orange-600 text-xl"></i>
            </div>
            <span className="text-2xl font-bold text-gray-900">{teamMembers.filter(t => t.status === 'active').length}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">الأعضاء النشطين</h3>
          <p className="text-gray-600">متصلين حالياً</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">العضو</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الدور</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">آخر دخول</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الصلاحيات</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الحالة</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {teamMembers.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <i className="ri-user-line text-purple-600"></i>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{member.name}</p>
                        <p className="text-sm text-gray-600">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${member.role === 'manager' ? 'bg-purple-100 text-purple-800' :
                      member.role === 'marketing' ? 'bg-blue-100 text-blue-800' :
                        member.role === 'support' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                      }`}>
                      {member.role === 'manager' ? 'مدير' :
                        member.role === 'marketing' ? 'تسويق' :
                          member.role === 'support' ? 'دعم' : 'إداري'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{member.lastLogin}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {member.permissions.slice(0, 2).map((perm, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          {perm === 'all' ? 'جميع الصلاحيات' : perm}
                        </span>
                      ))}
                      {member.permissions.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          +{member.permissions.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(member.status)}`}>
                      {member.status === 'active' ? 'نشط' : 'غير نشط'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedTeamMember(member);
                          setShowTeamModal(true);
                        }}
                        className="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded-lg transition-all duration-300"
                        title="تعديل"
                      >
                        <i className="ri-edit-line text-lg"></i>
                      </button>
                      <button
                        className="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded-lg transition-all duration-300"
                        title="حذف"
                      >
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // CRM System Section
  const renderCRMSystem = () => renderCRMManagement();

  // Backup System Section
  const renderBackupSystem = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">نظام النسخ الاحتياطي</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setShowBackupModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
          >
            <i className="ri-add-line text-xl"></i>
            إنشاء نسخة احتياطية
          </button>
          <button
            onClick={() => setShowScheduleModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
          >
            <i className="ri-calendar-schedule-line text-xl"></i>
            جدولة تلقائية
          </button>
          <button
            onClick={() => setShowNotificationSettingsModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
          >
            <i className="ri-settings-line text-xl"></i>
            إعدادات التنبيهات
          </button>
        </div>
      </div>

      {/* Backup Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">النسخ المكتملة</p>
              <p className="text-3xl font-bold text-blue-600">{backups.filter(b => b.status === 'completed').length}</p>
              <p className="text-sm text-blue-600">آخر 30 يوم</p>
            </div>
            <i className="ri-database-2-line text-4xl text-blue-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">إجمالي الحجم</p>
              <p className="text-3xl font-bold text-green-600">4.7 GB</p>
              <p className="text-sm text-green-600">جميع النسخ</p>
            </div>
            <i className="ri-hard-drive-line text-4xl text-green-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">آخر نسخة</p>
              <p className="text-3xl font-bold text-purple-600">اليوم</p>
              <p className="text-sm text-purple-600">02:00 ص</p>
            </div>
            <i className="ri-time-line text-4xl text-purple-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">معدل النجاح</p>
              <p className="text-3xl font-bold text-orange-600">98%</p>
              <p className="text-sm text-orange-600">ممتاز</p>
            </div>
            <i className="ri-check-line text-4xl text-orange-500"></i>
          </div>
        </div>
      </div>

      {/* Backup List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-800">سجل النسخ الاحتياطية</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">اسم النسخة</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">النوع</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الحجم</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">التاريخ</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الحالة</th>
                <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {backups.map((backup) => (
                <tr key={backup.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-100">
                        <i className={`${backup.type === 'full' ? 'ri-database-2-line' :
                          backup.type === 'database' ? 'ri-database-line' :
                            backup.type === 'files' ? 'ri-folder-line' :
                              'ri-settings-line'
                          } text-blue-600`}></i>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{backup.name}</p>
                        <p className="text-sm text-gray-600">
                          {backup.type === 'full' ? 'نسخة كاملة' :
                            backup.type === 'database' ? 'قاعدة البيانات' :
                              backup.type === 'files' ? 'الملفات' : 'الإعدادات'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${backup.type === 'full' ? 'bg-purple-100 text-purple-800' :
                      backup.type === 'database' ? 'bg-blue-100 text-blue-800' :
                        backup.type === 'files' ? 'bg-green-100 text-green-800' :
                          'bg-orange-100 text-orange-800'
                      }`}>
                      {backup.type === 'full' ? 'كاملة' :
                        backup.type === 'database' ? 'قاعدة بيانات' :
                          backup.type === 'files' ? 'ملفات' : 'إعدادات'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{backup.size}</td>
                  <td className="px-6 py-4 text-gray-700">{backup.date}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(backup.status)}`}>
                      {backup.status === 'completed' ? 'مكتملة' :
                        backup.status === 'in_progress' ? 'جاري' : 'فشلت'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        className="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded-lg transition-all duration-300"
                        title="تحميل"
                      >
                        <i className="ri-download-line text-lg"></i>
                      </button>
                      <button
                        className="bg-green-100 hover:bg-green-200 text-green-600 p-2 rounded-lg transition-all duration-300"
                        title="استعادة"
                      >
                        <i className="ri-refresh-line text-lg"></i>
                      </button>
                      <button
                        className="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded-lg transition-all duration-300"
                        title="حذف"
                      >
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Notifications System Section
  const renderNotificationsSystem = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">نظام التنبيهات المتقدم</h2>
        <div className="flex gap-3">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300">
            <i className="ri-check-double-line text-xl"></i>
            تحديد الكل كمقروء
          </button>
          <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300">
            <i className="ri-settings-line text-xl"></i>
            إعدادات التنبيهات
          </button>
        </div>
      </div>

      {/* Notification Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">عالية الأولوية</p>
              <p className="text-3xl font-bold text-red-600">{notifications.filter(n => n.priority === 'high' && !n.read).length}</p>
              <p className="text-sm text-red-600">يحتاج انتباه فوري</p>
            </div>
            <i className="ri-alarm-warning-line text-4xl text-red-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">متوسطة الأولوية</p>
              <p className="text-3xl font-bold text-yellow-600">{notifications.filter(n => n.priority === 'medium' && !n.read).length}</p>
              <p className="text-sm text-yellow-600">للمراجعة</p>
            </div>
            <i className="ri-notification-3-line text-4xl text-yellow-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">تجديدات قريبة</p>
              <p className="text-3xl font-bold text-blue-600">{notifications.filter(n => n.type === 'renewal').length}</p>
              <p className="text-sm text-blue-600">خلال 7 أيام</p>
            </div>
            <i className="ri-refresh-line text-4xl text-blue-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">إجمالي اليوم</p>
              <p className="text-3xl font-bold text-green-600">{notifications.filter(n => n.date.includes('2024-01-15')).length}</p>
              <p className="text-sm text-green-600">تنبيهات جديدة</p>
            </div>
            <i className="ri-notification-line text-4xl text-green-500"></i>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-800">قائمة التنبيهات</h3>
            <div className="flex gap-3">
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-8">
                <option>جميع التنبيهات</option>
                <option>غير مقروءة</option>
                <option>عالية الأولوية</option>
                <option>تجديدات</option>
                <option>أمان</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {notifications.map((notification) => (
            <div key={notification.id} className={`p-6 hover:bg-gray-50 transition-all duration-300 ${!notification.read ? 'bg-blue-50 border-r-4 border-blue-500' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-full ${notification.type === 'renewal' ? 'bg-blue-100' :
                  notification.type === 'security' ? 'bg-red-100' :
                    notification.type === 'error' ? 'bg-orange-100' :
                      'bg-green-100'
                  }`}>
                  <i className={`${notification.type === 'renewal' ? 'ri-refresh-line text-blue-600' :
                    notification.type === 'security' ? 'ri-shield-line text-red-600' :
                      notification.type === 'error' ? 'ri-error-warning-line text-orange-600' :
                        'ri-information-line text-green-600'
                    } text-xl`}></i>
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800">{notification.title}</h4>
                      <p className="text-gray-600 mt-1">{notification.message}</p>
                      <div className="flex items-center gap-4 mt-3">
                        <span className="text-sm text-gray-500">{notification.date}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${notification.priority === 'high' ? 'bg-red-100 text-red-800' :
                          notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                          {notification.priority === 'high' ? 'عالية' :
                            notification.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {!notification.read && (
                        <button
                          onClick={() => {
                            setNotifications(notifications.map(n =>
                              n.id === notification.id ? { ...n, read: true } : n
                            ));
                          }}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded-lg transition-all duration-300"
                          title="تحديد كمقروء"
                        >
                          <i className="ri-check-line"></i>
                        </button>
                      )}
                      <button
                        className="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded-lg transition-all duration-300"
                        title="حذف"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Add New Code Modal State
  const [showAddCodeModal, setShowAddCodeModal] = useState(false);
  const [newCode, setNewCode] = useState({
    name: '',
    description: '',
    language: 'javascript',
    code: '',
    category: 'frontend',
    tags: '',
    isActive: true
  });

  // Activities state for logging
  const [activities, setActivities] = useState<Activity[]>([
    {
      id: '1',
      type: 'whatsapp',
      description: 'تم إرسال رسالة واتساب للعميل سارة أحمد - تذكير بالتجديد',
      timestamp: '2024-01-15 14:30',
      status: 'تم الإرسال',
      customerId: '1'
    },
    {
      id: '2',
      type: 'email',
      description: 'تم إرسال إيميل تأكيد طلب للعميل خالد محمود',
      timestamp: '2024-01-15 13:45',
      status: 'تم الإرسال',
      customerId: '2'
    },
    {
      id: '3',
      type: 'customer',
      description: 'تم إضافة عميل جديد: فاطمة علي حسن من الإمارات',
      timestamp: '2024-01-15 12:20',
      status: 'مكتمل',
      customerId: '3'
    },
    {
      id: '4',
      type: 'birthday',
      description: 'تم جدولة رسالة عيد ميلاد للعميل سارة أحمد في 15 مارس',
      timestamp: '2024-01-15 11:15',
      status: 'مجدول',
      customerId: '1'
    },
    {
      id: '5',
      type: 'order',
      description: 'طلب جديد تلقائي: Microsoft Office 365 للعميل أحمد محمد - $299.99',
      timestamp: '2024-01-15 10:30',
      status: 'مكتمل',
      customerId: '4'
    }
  ]);

  // Code Management Data
  const [codeLibrary, setCodeLibrary] = useState([
    {
      id: '1',
      name: 'React Hook للتحقق من الصحة',
      language: 'typescript',
      category: 'hook',
      description: 'خطاف مخصص للتحقق من صحة النماذج مع دعم القواعد المتقدمة',
      code: `import { useState, useCallback } from 'react';

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}

interface ValidationRules {
  [key: string]: ValidationRule;
}

export const useFormValidation = (rules: ValidationRules) => {
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [touched, setTouched] = useState<{[key: string]: boolean}>({});

  const validate = useCallback((name: string, value: any) => {
    const rule = rules[name];
    if (!rule) return null;

    if (rule.required && (!value || value.toString().trim() === '')) {
      return 'هذا الحقل مطلوب';
    }

    if (rule.minLength && value.length < rule.minLength) {
      return \`يجب أن يكون الطول أكبر من \${rule.minLength} أحرف\`;
    }

    if (rule.maxLength && value.length > rule.maxLength) {
      return \`يجب أن يكون الطول أقل من \${rule.maxLength} أحرف\`;
    }

    if (rule.pattern && !rule.pattern.test(value)) {
      return 'تنسيق غير صحيح';
    }

    if (rule.custom) {
      return rule.custom(value);
    }

    return null;
  }, [rules]);

  const validateField = useCallback((name: string, value: any) => {
    const error = validate(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error || ''
    }));
    return !error;
  }, [validate]);

  const validateAll = useCallback((values: {[key: string]: any}) => {
    const newErrors: {[key: string]: string} = {};
    let isValid = true;

    Object.keys(rules).forEach(name => {
      const error = validate(name, values[name]);
      if (error) {
        newErrors[name] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [validate, rules]);

  const setFieldTouched = useCallback((name: string) => {
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  }, []);

  const resetValidation = useCallback(() => {
    setErrors({});
    setTouched({});
  }, []);

  return {
    errors,
    touched,
    validateField,
    validateAll,
    setFieldTouched,
    resetValidation,
    isFieldValid: (name: string) => !errors[name] && touched[name]
  };
};`,
      tags: ['react', 'validation', 'hook', 'form'],
      isActive: true,
      createdAt: '2024-01-15',
      author: 'فريق التطوير'
    }
  ]);

  // Code Management Functions
  const handleAddCode = () => {
    if (!newCode.name.trim() || !newCode.code.trim()) {
      alert('يرجى ملء الحقول المطلوبة (الاسم والكود)');
      return;
    }

    const codeEntry = {
      id: Date.now().toString(),
      ...newCode,
      tags: newCode.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      createdAt: new Date().toLocaleDateString('ar-EG'),
      updatedAt: new Date().toLocaleDateString('ar-EG'),
      author: 'المطور الحالي'
    };

    setCodeLibrary(prev => [codeEntry, ...prev]);

    // Add to activity log
    const newActivity: Activity = {
      id: Date.now().toString(),
      type: 'customer',
      description: `تم إضافة كود جديد: ${newCode.name} (${newCode.language})`,
      timestamp: new Date().toLocaleString('ar-EG'),
      status: 'مكتمل'
    };
    setActivities(prev => [newActivity, ...prev]);

    // Reset form
    setNewCode({
      name: '',
      description: '',
      language: 'javascript',
      code: '',
      category: 'frontend',
      tags: '',
      isActive: true
    });

    setShowAddCodeModal(false);
    alert('تم إضافة الكود بنجاح!');
  };

  const codeLanguages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'html', label: 'HTML' },
    { value: 'css', label: 'CSS' },
    { value: 'python', label: 'Python' },
    { value: 'php', label: 'PHP' },
    { value: 'sql', label: 'SQL' },
    { value: 'json', label: 'JSON' },
    { value: 'xml', label: 'XML' }
  ];

  const codeCategories = [
    { value: 'frontend', label: 'واجهة أمامية', count: 89 },
    { value: 'backend', label: 'واجهة خلفية', count: 67 },
    { value: 'component', label: 'مكونات', count: 45 },
    { value: 'api', label: 'واجهة برمجية', count: 23 },
    { value: 'database', label: 'قاعدة بيانات', count: 15 },
    { value: 'utility', label: 'أدوات مساعدة', count: 12 },
    { value: 'hook', label: 'خطافات', count: 8 },
    { value: 'style', label: 'تنسيقات', count: 6 }
  ];

  const codeTemplates = [
    {
      name: 'React Component',
      language: 'typescript',
      category: 'components',
      code: `import React from 'react';

interface Props {
  title: string;
  children: React.ReactNode;
}

const MyComponent: React.FC<Props> = ({ title, children }) => {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      {children}
    </div>
  );
};

export default MyComponent;`
    },
    {
      name: 'Custom Hook',
      language: 'typescript',
      category: 'hooks',
      code: `import { useState, useEffect } from 'react';

interface UseCustomHookReturn {
  data: any;
  loading: boolean;
  error: string | null;
}

const useCustomHook = (url: string): UseCustomHookReturn => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(url);
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return { data, loading, error };
};

export default useCustomHook;`
    },
    {
      name: 'API Function',
      language: 'javascript',
      category: 'api',
      code: `const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(\`/api/\${endpoint}\`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    if (!response.ok) {
      throw new Error(\`HTTP error! status: \${response.status}\`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

export default apiCall;`
    },
    {
      name: 'CSS Animation',
      language: 'css',
      category: 'styles',
      code: `@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in-up {
  animation: fadeInUp 0.6s ease-out forwards;
}

.hover-scale {
  transition: transform 0.3s ease;
}

.hover-scale:hover {
  transform: scale(1.05);
}`
    },
    {
      name: 'Google Analytics',
      language: 'javascript',
      category: 'tools',
      code: `// Google Analytics 4 (GA4) Setup
(function() {
  // Replace 'GA_MEASUREMENT_ID' with your actual measurement ID
  const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
  
  // Load Google Analytics script
  const script = document.createElement('script');
  script.async = true;
  script.src = \`https://www.googletagmanager.com/gtag/js?id=\${GA_MEASUREMENT_ID}\`;
  document.head.appendChild(script);
  
  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID);
  
  // Custom event tracking function
  window.trackEvent = function(eventName, parameters = {}) {
    gtag('event', eventName, parameters);
  };
  
  // Page view tracking
  window.trackPageView = function(pagePath) {
    gtag('config', GA_MEASUREMENT_ID, {
      page_path: pagePath
    });
  };
})();

// Usage examples:
// trackEvent('button_click', { button_name: 'header_cta' });
// trackPageView('/new-page');`
    },
    {
      name: 'Facebook Pixel',
      language: 'javascript',
      category: 'tools',
      code: `// Facebook Pixel Setup
(function() {
  // Replace 'YOUR_PIXEL_ID' with your actual Facebook Pixel ID
  const PIXEL_ID = 'YOUR_PIXEL_ID';
  
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');
  
  // Custom event tracking functions
  window.trackFBEvent = function(eventName, parameters = {}) {
    fbq('track', eventName, parameters);
  };
  
  // Standard events
  window.trackPurchase = function(value, currency = 'USD') {
    fbq('track', 'Purchase', {value: value, currency: currency});
  };
  
  window.trackAddToCart = function(contentName, value, currency = 'USD') {
    fbq('track', 'AddToCart', {
      content_name: contentName,
      value: value,
      currency: currency
    });
  };
})();

// Usage examples:
// trackFBEvent('Lead');
// trackPurchase(29.99, 'USD');
// trackAddToCart('Product Name', 19.99);`
    },
    {
      name: 'Google Tag Manager',
      language: 'javascript',
      category: 'tools',
      code: `// Google Tag Manager Setup
(function() {
  // Replace 'GTM-XXXXXXX' with your actual GTM container ID
  const GTM_ID = 'GTM-XXXXXXX';
  
  // GTM script injection
  (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer',GTM_ID);
  
  // DataLayer push function
  window.pushToDataLayer = function(eventName, eventData = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      ...eventData
    });
  };
  
  // Common event tracking functions
  window.trackGTMEvent = function(action, category, label, value) {
    pushToDataLayer('custom_event', {
      event_category: category,
      event_action: action,
      event_label: label,
      value: value
    });
  };
})();

// Add this noscript tag to your HTML body:
// <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXXX" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>

// Usage examples:
// pushToDataLayer('page_view', { page_title: 'Home Page' });
// trackGTMEvent('click', 'button', 'header_cta', 1);`
    },
    {
      name: 'WhatsApp Integration',
      language: 'javascript',
      category: 'tools',
      code: `// WhatsApp Business Integration
class WhatsAppIntegration {
  constructor(phoneNumber, defaultMessage = '') {
    this.phoneNumber = phoneNumber.replace(/[^0-9]/g, ''); // Remove non-numeric characters
    this.defaultMessage = defaultMessage;
  }
  
  // Open WhatsApp chat with pre-filled message
  openChat(message = this.defaultMessage) {
    const encodedMessage = encodeURIComponent(message);
    const url = \`https://wa.me/\${this.phoneNumber}?text=\${encodedMessage}\`;
    window.open(url, '_blank');
  }
  
  // Create WhatsApp button
  createButton(containerId, buttonText = 'تواصل عبر واتساب', customMessage = '') {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const button = document.createElement('button');
    button.innerHTML = \`
      <i class="ri-whatsapp-line"></i>
      \${buttonText}
    \`;
    button.className = 'whatsapp-btn bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors';
    button.onclick = () => this.openChat(customMessage);
    
    container.appendChild(button);
  }
  
  // Track WhatsApp clicks
  trackClick(eventName = 'whatsapp_click') {
    if (typeof gtag !== 'undefined') {
      gtag('event', eventName, {
        event_category: 'engagement',
        event_label: 'whatsapp_button'
      });
    }
  }
}

// Usage example:
const whatsapp = new WhatsAppIntegration('201234567890', 'مرحباً، أريد الاستفسار عن خدماتكم');

// Create button
// whatsapp.createButton('whatsapp-container', 'تواصل معنا', 'رسالة مخصصة');

// Direct usage
// whatsapp.openChat('رسالة مخصصة');`
    },
    {
      name: 'Email Validation',
      language: 'javascript',
      category: 'utils',
      code: `// Advanced Email Validation
class EmailValidator {
  constructor() {
    // Common email patterns
    this.patterns = {
      basic: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      strict: /^[a-zA-Z0-9.!#$%&'*+/=?^_\`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
    };
    
    // Disposable email domains
    this.disposableDomains = [
      '10minutemail.com', 'tempmail.org', 'guerrillamail.com',
      'mailinator.com', 'throwaway.email'
    ];
  }
  
  // Basic email validation
  isValid(email, strict = false) {
    if (!email || typeof email !== 'string') return false;
    
    const pattern = strict ? this.patterns.strict : this.patterns.basic;
    return pattern.test(email.toLowerCase());
  }
  
  // Check if email is from disposable domain
  isDisposable(email) {
    if (!this.isValid(email)) return false;
    
    const domain = email.toLowerCase().split('@')[1];
    return this.disposableDomains.includes(domain);
  }
  
  // Comprehensive validation
  validate(email) {
    const result = {
      isValid: false,
      isDisposable: false,
      errors: []
    };
    
    if (!email) {
      result.errors.push('البريد الإلكتروني مطلوب');
      return result;
    }
    
    if (!this.isValid(email)) {
      result.errors.push('تنسيق البريد الإلكتروني غير صحيح');
      return result;
    }
    
    result.isValid = true;
    result.isDisposable = this.isDisposable(email);
    
    if (result.isDisposable) {
      result.errors.push('لا يُسمح بعناوين البريد المؤقتة');
    }
    
    return result;
  }
  
  // Format email for display
  format(email) {
    return email ? email.toLowerCase().trim() : '';
  }
}

// Usage example:
const emailValidator = new EmailValidator();

// Basic validation
// const isValid = emailValidator.isValid('user@example.com');

// Comprehensive validation
// const validation = emailValidator.validate('user@example.com');
// console.log(validation); // { isValid: true, isDisposable: false, errors: [] }`
    },
    {
      name: 'Local Storage Manager',
      language: 'javascript',
      category: 'utils',
      code: `// Advanced Local Storage Manager
class StorageManager {
  constructor(prefix = 'app_') {
    this.prefix = prefix;
    this.isSupported = this.checkSupport();
  }
  
  // Check if localStorage is supported
  checkSupport() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }
  
  // Generate prefixed key
  getKey(key) {
    return \`\${this.prefix}\${key}\`;
  }
  
  // Set item with expiration
  set(key, value, expirationMinutes = null) {
    if (!this.isSupported) return false;
    
    try {
      const item = {
        value: value,
        timestamp: Date.now(),
        expiration: expirationMinutes ? Date.now() + (expirationMinutes * 60 * 1000) : null
      };
      
      localStorage.setItem(this.getKey(key), JSON.stringify(item));
      return true;
    } catch (e) {
      console.error('Storage set error:', e);
      return false;
    }
  }
  
  // Get item with expiration check
  get(key, defaultValue = null) {
    if (!this.isSupported) return defaultValue;
    
    try {
      const itemStr = localStorage.getItem(this.getKey(key));
      if (!itemStr) return defaultValue;
      
      const item = JSON.parse(itemStr);
      
      // Check expiration
      if (item.expiration && Date.now() > item.expiration) {
        this.remove(key);
        return defaultValue;
      }
      
      return item.value;
    } catch (e) {
      console.error('Storage get error:', e);
      return defaultValue;
    }
  }
  
  // Remove item
  remove(key) {
    if (!this.isSupported) return false;
    
    try {
      localStorage.removeItem(this.getKey(key));
      return true;
    } catch (e) {
      console.error('Storage remove error:', e);
      return false;
    }
  }
  
  // Clear all prefixed items
  clear() {
    if (!this.isSupported) return false;
    
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (e) {
      console.error('Storage clear error:', e);
      return false;
    }
  }
  
  // Get all prefixed items
  getAll() {
    if (!this.isSupported) return {};
    
    const items = {};
    const keys = Object.keys(localStorage);
    
    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        const cleanKey = key.replace(this.prefix, '');
        items[cleanKey] = this.get(cleanKey);
      }
    });
    
    return items;
  }
}

// Usage example:
const storage = new StorageManager('myapp_');

// Set with expiration (30 minutes)
// storage.set('user_token', 'abc123', 30);

// Get value
// const token = storage.get('user_token');

// Set without expiration
// storage.set('user_preferences', { theme: 'dark', language: 'ar' });`
    }
  ];

  // Custom Code Editor Section
  const renderCustomCodeEditor = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">محرر الأكواد المخصصة الشامل</h2>
        <button
          onClick={() => setShowAddCodeModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap"
        >
          <i className="ri-code-line text-xl"></i>
          إضافة كود جديد
        </button>
      </div>

      {/* Code Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">إجمالي الأكواد</p>
              <p className="text-3xl font-bold text-purple-600">{codeLibrary.length}</p>
              <p className="text-sm text-purple-600">في المكتبة</p>
            </div>
            <i className="ri-code-box-line text-4xl text-purple-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">أكواد نشطة</p>
              <p className="text-3xl font-bold text-green-600">{codeLibrary.filter(c => c.isActive).length}</p>
              <p className="text-sm text-green-600">جاهزة للاستخدام</p>
            </div>
            <i className="ri-play-circle-line text-4xl text-green-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">مكونات</p>
              <p className="text-3xl font-bold text-blue-600">{codeLibrary.filter(c => c.category === 'component').length}</p>
              <p className="text-sm text-blue-600">قابلة لإعادة الاستخدام</p>
            </div>
            <i className="ri-puzzle-line text-4xl text-blue-500"></i>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-lg">قوالب جاهزة</p>
              <p className="text-3xl font-bold text-orange-600">{codeTemplates.length}</p>
              <p className="text-sm text-orange-600">للبدء السريع</p>
            </div>
            <i className="ri-file-copy-line text-4xl text-orange-500"></i>
          </div>
        </div>
      </div>

      {/* Quick Templates */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">قوالب سريعة</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {codeTemplates.map((template, index) => (
            <button
              key={index}
              onClick={() => {
                setNewCode(prev => ({
                  ...prev,
                  name: template.name,
                  language: template.language,
                  code: template.code
                }));
                setShowAddCodeModal(true);
              }}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all duration-300"
            >
              <i className="ri-file-code-line text-3xl text-purple-600 mb-2"></i>
              <p className="font-semibold text-gray-800">{template.name}</p>
              <p className="text-sm text-gray-600">{template.language}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Code Categories */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">تصنيفات الأكواد</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {codeCategories.map((category) => (
            <div key={category.value} className="text-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="text-2xl font-bold text-gray-800">{category.count}</div>
              <div className="text-sm text-gray-600">{category.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Code Library */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-800">مكتبة الأكواد</h3>
            <div className="flex gap-3">
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 pr-8">
                <option>جميع اللغات</option>
                {codeLanguages.map(lang => (
                  <option key={lang.value} value={lang.value}>{lang.label}</option>
                ))}
              </select>
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 pr-8">
                <option>جميع التصنيفات</option>
                {codeCategories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {codeLibrary.map((code) => (
            <div key={code.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h4 className="text-lg font-semibold text-gray-800">{code.name}</h4>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${code.language === 'javascript' ? 'bg-yellow-100 text-yellow-800' :
                      code.language === 'typescript' ? 'bg-blue-100 text-blue-800' :
                        code.language === 'python' ? 'bg-green-100 text-green-800' :
                          code.language === 'css' ? 'bg-pink-100 text-pink-800' :
                            code.language === 'sql' ? 'bg-purple-100 text-purple-800' :
                              'bg-gray-100 text-gray-800'
                      }`}>
                      {code.language}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${code.category === 'frontend' ? 'bg-blue-100 text-blue-800' :
                      code.category === 'backend' ? 'bg-green-100 text-green-800' :
                        code.category === 'component' ? 'bg-purple-100 text-purple-800' :
                          code.category === 'api' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                      }`}>
                      {codeCategories.find(c => c.value === code.category)?.label || code.category}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${code.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                      {code.isActive ? 'نشط' : 'معطل'}
                    </span>
                  </div>

                  <p className="text-gray-600 mb-3">{code.description}</p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {code.tags.map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-green-400 overflow-x-auto">
                    <pre className="whitespace-pre-wrap">{code.code.substring(0, 300)}...</pre>
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                    <span>بواسطة: {code.author}</span>
                    <span>تاريخ الإنشاء: {code.createdAt}</span>
                  </div>
                </div>

                <div className="flex gap-2 mr-4">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(code.code);
                      alert('تم نسخ الكود!');
                    }}
                    className="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded-lg transition-all duration-300"
                    title="نسخ الكود"
                  >
                    <i className="ri-file-copy-line text-lg"></i>
                  </button>
                  <button
                    className="bg-green-100 hover:bg-green-200 text-green-600 p-2 rounded-lg transition-all duration-300"
                    title="عرض الكود كاملاً"
                  >
                    <i className="ri-eye-line text-lg"></i>
                  </button>
                  <button
                    className="bg-purple-100 hover:bg-purple-200 text-purple-600 p-2 rounded-lg transition-all duration-300"
                    title="تعديل"
                  >
                    <i className="ri-edit-line text-lg"></i>
                  </button>
                  <button
                    className="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded-lg transition-all duration-300"
                    title="حذف"
                  >
                    <i className="ri-delete-bin-line text-lg"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Enhanced Integrations Management Section
  const renderIntegrationsManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">إدارة التكاملات المتقدمة</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddIntegrationModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
          >
            <i className="ri-add-line text-xl"></i>
            إضافة تكامل جديد
          </button>
          <div className="bg-blue-50 px-4 py-2 rounded-lg">
            <span className="text-blue-600 font-semibold">{integrations.filter(i => i.status === 'connected').length}</span>
            <span className="text-blue-600 text-sm mr-2">تكامل متصل</span>
          </div>
          <div className="bg-gray-50 px-4 py-2 rounded-lg">
            <span className="text-gray-600 font-semibold">{integrations.length}</span>
            <span className="text-gray-600 text-sm mr-2">إجمالي التكاملات</span>
          </div>
        </div>
      </div>

      {/* Integration Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">التكاملات النشطة</p>
              <p className="text-2xl font-bold text-gray-900">{integrations.filter(i => i.status === 'connected').length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <i className="ri-megaphone-line text-blue-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">التسويق</p>
              <p className="text-2xl font-bold text-gray-900">{integrations.filter(i => i.type === 'marketing').length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100">
              <i className="ri-bar-chart-line text-purple-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">التحليلات</p>
              <p className="text-2xl font-bold text-gray-900">{integrations.filter(i => i.type === 'analytics').length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-orange-100">
              <i className="ri-message-line text-orange-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">التواصل</p>
              <p className="text-2xl font-bold text-gray-900">{integrations.filter(i => i.type === 'communication').length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100">
              <i className="ri-error-warning-line text-red-600 text-xl"></i>
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">أخطاء</p>
              <p className="text-2xl font-bold text-gray-900">{integrations.filter(i => i.status === 'error').length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map((integration) => (
          <div key={integration.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="p-2 rounded-lg bg-gray-100">
                    <i className={`${getTypeIcon(integration.type)} text-gray-600 text-xl`}></i>
                  </div>
                  <div className="mr-3">
                    <h3 className="text-lg font-semibold text-gray-900">{integration.name}</h3>
                    <p className="text-sm text-gray-500 capitalize">
                      {integration.type === 'marketing' ? 'تسويق' :
                        integration.type === 'analytics' ? 'تحليلات' :
                          integration.type === 'communication' ? 'تواصل' :
                            integration.type === 'payment' ? 'مدفوعات' :
                              integration.type === 'ecommerce' ? 'تجارة إلكترونية' :
                                integration.type}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(integration.status)}`}>
                  {integration.status === 'connected' ? 'متصل' :
                    integration.status === 'error' ? 'خطأ' : 'غير متصل'}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">{integration.description}</p>
                </div>

                {integration.lastSync && (
                  <div>
                    <p className="text-sm text-gray-500">
                      آخر مزامنة: {integration.lastSync}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex space-x-2 space-x-reverse mt-6">
                <button
                  onClick={() => {
                    setSelectedIntegration(integration);
                    setShowIntegrationModal(true);
                  }}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                >
                  معاينة
                </button>

                {integration.status === 'connected' ? (
                  <>
                    <button className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium whitespace-nowrap">
                      إعدادات
                    </button>
                    <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                      <i className="ri-refresh-line"></i>
                    </button>
                  </>
                ) : (
                  <button className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium whitespace-nowrap">
                    اتصال
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Add SEO Management State
  const [showSEOTools, setShowSEOTools] = useState(false);
  const [seoToolsTab, setSeoToolsTab] = useState('overview');

  // SEO Data States
  const [seoMetrics, setSeoMetrics] = useState({
    overallScore: 87,
    technicalSEO: 92,
    onPageSEO: 85,
    offPageSEO: 81,
    contentQuality: 88,
    userExperience: 90,
    mobileOptimization: 94,
    pageSpeed: 78
  });

  const [keywordData, setKeywordData] = useState([
    {
      id: '1',
      keyword: 'برامج مايكروسوفت',
      volume: 12500,
      difficulty: 65,
      cpc: 2.5,
      trend: 'up',
      position: 3,
      traffic: 850,
      opportunities: 'عالية'
    },
    {
      id: '2',
      keyword: 'شراء office 365',
      volume: 8900,
      difficulty: 58,
      cpc: 3.2,
      trend: 'up',
      position: 5,
      traffic: 620,
      opportunities: 'متوسطة'
    },
    {
      id: '3',
      keyword: 'تحميل برامج تصميم',
      volume: 15200,
      difficulty: 72,
      cpc: 1.8,
      trend: 'stable',
      position: 8,
      traffic: 480,
      opportunities: 'عالية'
    },
    {
      id: '4',
      keyword: 'adobe creative cloud سعر',
      volume: 6700,
      difficulty: 45,
      cpc: 2.9,
      trend: 'down',
      position: 12,
      traffic: 320,
      opportunities: 'منخفضة'
    }
  ]);

  const [competitorData, setCompetitorData] = useState([
    {
      id: '1',
      name: 'منافس 1',
      domain: 'competitor1.com',
      domainAuthority: 68,
      organicTraffic: 125000,
      backlinks: 8500,
      keywords: 2340,
      contentScore: 82
    },
    {
      id: '2',
      name: 'منافس 2',
      domain: 'competitor2.com',
      domainAuthority: 72,
      organicTraffic: 156000,
      backlinks: 12300,
      keywords: 3120,
      contentScore: 88
    },
    {
      id: '3',
      name: 'منافس 3',
      domain: 'competitor3.com',
      domainAuthority: 61,
      organicTraffic: 98000,
      backlinks: 6200,
      keywords: 1890,
      contentScore: 75
    }
  ]);

  const [backlinkData, setBacklinkData] = useState([
    {
      id: '1',
      sourceUrl: 'https://techblog.com/article',
      targetUrl: '/products/office-365',
      domainAuthority: 75,
      pageAuthority: 68,
      anchorText: 'أفضل عروض Office 365',
      type: 'dofollow',
      status: 'active',
      firstSeen: '2024-01-10'
    },
    {
      id: '2',
      sourceUrl: 'https://softwarereview.net/review',
      targetUrl: '/products/adobe-cc',
      domainAuthority: 82,
      pageAuthority: 71,
      anchorText: 'Adobe Creative Cloud',
      type: 'dofollow',
      status: 'active',
      firstSeen: '2024-01-08'
    },
    {
      id: '3',
      sourceUrl: 'https://forum.example.com/thread',
      targetUrl: '/home',
      domainAuthority: 45,
      pageAuthority: 38,
      anchorText: 'متجر البرامج',
      type: 'nofollow',
      status: 'lost',
      firstSeen: '2023-12-15'
    }
  ]);

  const [siteAuditIssues, setSiteAuditIssues] = useState([
    {
      id: '1',
      type: 'error',
      category: 'technical',
      title: 'صفحات بدون عنوان meta',
      description: '5 صفحات لا تحتوي على عنوان meta مناسب',
      impact: 'high',
      affectedPages: 5,
      priority: 'عاجل'
    },
    {
      id: '2',
      type: 'warning',
      category: 'content',
      title: 'محتوى مكرر',
      description: '12 صفحة تحتوي على محتوى مكرر جزئياً',
      impact: 'medium',
      affectedPages: 12,
      priority: 'متوسط'
    },
    {
      id: '3',
      type: 'warning',
      category: 'performance',
      title: 'صور غير محسّنة',
      description: '28 صورة بحجم أكبر من 500KB',
      impact: 'medium',
      affectedPages: 18,
      priority: 'متوسط'
    },
    {
      id: '4',
      type: 'info',
      category: 'links',
      title: 'روابط داخلية مفقودة',
      description: 'فرص لإضافة روابط داخلية في 15 صفحة',
      impact: 'low',
      affectedPages: 15,
      priority: 'منخفض'
    }
  ]);

  const [schemaMarkup, setSchemaMarkup] = useState([
    {
      id: '1',
      type: 'Organization',
      status: 'active',
      pages: ['الصفحة الرئيسية'],
      lastUpdated: '2024-01-15'
    },
    {
      id: '2',
      type: 'Product',
      status: 'active',
      pages: ['جميع صفحات المنتجات'],
      lastUpdated: '2024-01-14'
    },
    {
      id: '3',
      type: 'BreadcrumbList',
      status: 'active',
      pages: ['جميع الصفحات'],
      lastUpdated: '2024-01-13'
    },
    {
      id: '4',
      type: 'FAQPage',
      status: 'inactive',
      pages: ['صفحة الأسئلة الشائعة'],
      lastUpdated: '2024-01-10'
    }
  ]);

  // SEO Tools Render Function
  const renderSEOTools = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">أدوات تحسين محركات البحث المتقدمة</h2>
        <div className="flex gap-3">
          <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap">
            <i className="ri-refresh-line text-xl"></i>
            تحديث البيانات
          </button>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap">
            <i className="ri-download-line text-xl"></i>
            تصدير التقرير
          </button>
        </div>
      </div>

      {/* SEO Tabs */}
      <div className="bg-white rounded-xl shadow-lg p-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'نظرة عامة', icon: 'ri-dashboard-line' },
            { id: 'keywords', label: 'الكلمات المفتاحية', icon: 'ri-key-line' },
            { id: 'competitors', label: 'تحليل المنافسين', icon: 'ri-user-search-line' },
            { id: 'backlinks', label: 'الروابط الخلفية', icon: 'ri-links-line' },
            { id: 'audit', label: 'فحص الموقع', icon: 'ri-search-eye-line' },
            { id: 'content', label: 'تحسين المحتوى', icon: 'ri-article-line' },
            { id: 'technical', label: 'SEO التقني', icon: 'ri-code-line' },
            { id: 'schema', label: 'Schema Markup', icon: 'ri-code-box-line' },
            { id: 'local', label: 'SEO المحلي', icon: 'ri-map-pin-line' },
            { id: 'analytics', label: 'تحليلات متقدمة', icon: 'ri-line-chart-line' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSeoToolsTab(tab.id)}
              className={`px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2 whitespace-nowrap ${seoToolsTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
                }`}
            >
              <i className={`${tab.icon} text-lg`}></i>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SEO Overview */}
      {seoToolsTab === 'overview' && (
        <div className="space-y-6">
          {/* SEO Score Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-blue-100 text-sm">النقاط الإجمالية</p>
                  <p className="text-4xl font-bold">{seoMetrics.overallScore}</p>
                  <p className="text-blue-100 text-sm">من 100</p>
                </div>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-trophy-line text-3xl"></i>
                </div>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div className="bg-white rounded-full h-2" style={{ width: `${seoMetrics.overallScore}%` }}></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-green-100 text-sm">SEO التقني</p>
                  <p className="text-4xl font-bold">{seoMetrics.technicalSEO}</p>
                  <p className="text-green-100 text-sm">ممتاز</p>
                </div>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-code-line text-3xl"></i>
                </div>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div className="bg-white rounded-full h-2" style={{ width: `${seoMetrics.technicalSEO}%` }}></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-purple-100 text-sm">جودة المحتوى</p>
                  <p className="text-4xl font-bold">{seoMetrics.contentQuality}</p>
                  <p className="text-purple-100 text-sm">جيد جداً</p>
                </div>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-article-line text-3xl"></i>
                </div>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div className="bg-white rounded-full h-2" style={{ width: `${seoMetrics.contentQuality}%` }}></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-orange-100 text-sm">سرعة الصفحة</p>
                  <p className="text-4xl font-bold">{seoMetrics.pageSpeed}</p>
                  <p className="text-orange-100 text-sm">يحتاج تحسين</p>
                </div>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="ri-speed-line text-3xl"></i>
                </div>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div className="bg-white rounded-full h-2" style={{ width: `${seoMetrics.pageSpeed}%` }}></div>
              </div>
            </div>
          </div>

          {/* Detailed Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <i className="ri-bar-chart-line text-blue-600"></i>
                مؤشرات الأداء الرئيسية
              </h3>
              <div className="space-y-4">
                {[
                  { label: 'On-Page SEO', value: seoMetrics.onPageSEO, color: 'blue' },
                  { label: 'Off-Page SEO', value: seoMetrics.offPageSEO, color: 'green' },
                  { label: 'تجربة المستخدم', value: seoMetrics.userExperience, color: 'purple' },
                  { label: 'التحسين للموبايل', value: seoMetrics.mobileOptimization, color: 'pink' }
                ].map((metric, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-700 font-medium">{metric.label}</span>
                      <span className={`text-${metric.color}-600 font-bold`}>{metric.value}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`bg-${metric.color}-500 rounded-full h-3 transition-all duration-500`}
                        style={{ width: `${metric.value}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <i className="ri-alert-line text-orange-600"></i>
                المشاكل الحرجة
              </h3>
              <div className="space-y-3">
                {siteAuditIssues.filter(issue => issue.type === 'error').map((issue) => (
                  <div key={issue.id} className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
                    <i className="ri-error-warning-line text-red-600 text-xl mt-1"></i>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{issue.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                          {issue.affectedPages} صفحات متأثرة
                        </span>
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                          {issue.priority}
                        </span>
                      </div>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800 whitespace-nowrap">
                      إصلاح الآن
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <i className="ri-flashlight-line text-purple-600"></i>
              إجراءات سريعة لتحسين SEO
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button className="bg-white hover:bg-gray-50 p-4 rounded-xl border-2 border-gray-200 hover:border-blue-400 transition-all duration-300 text-right">
                <i className="ri-search-line text-2xl text-blue-600 mb-2"></i>
                <h4 className="font-semibold text-gray-900">بحث الكلمات المفتاحية</h4>
                <p className="text-sm text-gray-600 mt-1">اكتشف كلمات مفتاحية جديدة</p>
              </button>

              <button className="bg-white hover:bg-gray-50 p-4 rounded-xl border-2 border-gray-200 hover:border-green-400 transition-all duration-300 text-right">
                <i className="ri-file-text-line text-2xl text-green-600 mb-2"></i>
                <h4 className="font-semibold text-gray-900">تحسين المحتوى</h4>
                <p className="text-sm text-gray-600 mt-1">تحليل وتحسين المحتوى</p>
              </button>

              <button className="bg-white hover:bg-gray-50 p-4 rounded-xl border-2 border-gray-200 hover:border-purple-400 transition-all duration-300 text-right">
                <i className="ri-links-line text-2xl text-purple-600 mb-2"></i>
                <h4 className="font-semibold text-gray-900">بناء الروابط</h4>
                <p className="text-sm text-gray-600 mt-1">استراتيجيات الروابط الخلفية</p>
              </button>

              <button className="bg-white hover:bg-gray-50 p-4 rounded-xl border-2 border-gray-200 hover:border-orange-400 transition-all duration-300 text-right">
                <i className="ri-speed-line text-2xl text-orange-600 mb-2"></i>
                <h4 className="font-semibold text-gray-900">تحسين السرعة</h4>
                <p className="text-sm text-gray-600 mt-1">تسريع تحميل الصفحات</p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keywords Research Tab */}
      {seoToolsTab === 'keywords' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <i className="ri-key-line text-blue-600"></i>
                بحث وتحليل الكلمات المفتاحية
              </h3>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap">
                <i className="ri-add-line"></i>
                إضافة كلمة مفتاحية
              </button>
            </div>

            {/* Keyword Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">إجمالي الكلمات</p>
                    <p className="text-2xl font-bold text-gray-900">{keywordData.length}</p>
                  </div>
                  <i className="ri-key-line text-3xl text-blue-600"></i>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">متوسط الترتيب</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {Math.round(keywordData.reduce((sum, k) => sum + k.position, 0) / keywordData.length)}
                    </p>
                  </div>
                  <i className="ri-trophy-line text-3xl text-green-600"></i>
                </div>
              </div>

              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">إجمالي الزيارات</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {keywordData.reduce((sum, k) => sum + k.traffic, 0).toLocaleString()}
                    </p>
                  </div>
                  <i className="ri-user-line text-3xl text-purple-600"></i>
                </div>
              </div>

              <div className="bg-orange-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">فرص عالية</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {keywordData.filter(k => k.opportunities === 'عالية').length}
                    </p>
                  </div>
                  <i className="ri-star-line text-3xl text-orange-600"></i>
                </div>
              </div>
            </div>

            {/* Keywords Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الكلمة المفتاحية</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">حجم البحث</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الصعوبة</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">CPC</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الترتيب</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الزيارات</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الاتجاه</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الفرص</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {keywordData.map((keyword) => (
                    <tr key={keyword.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <i className="ri-key-line text-blue-600"></i>
                          <span className="font-semibold text-gray-900">{keyword.keyword}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{keyword.volume.toLocaleString()}/شهر</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div
                              className={`rounded-full h-2 ${keyword.difficulty < 40 ? 'bg-green-500' :
                                keyword.difficulty < 70 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                              style={{ width: `${keyword.difficulty}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{keyword.difficulty}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700">${keyword.cpc}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${keyword.position <= 3 ? 'bg-green-100 text-green-800' :
                          keyword.position <= 10 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                          #{keyword.position}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{keyword.traffic}</td>
                      <td className="px-6 py-4">
                        <i className={`text-xl ${keyword.trend === 'up' ? 'ri-arrow-up-line text-green-600' :
                          keyword.trend === 'down' ? 'ri-arrow-down-line text-red-600' :
                            'ri-subtract-line text-gray-600'
                          }`}></i>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${keyword.opportunities === 'عالية' ? 'bg-green-100 text-green-800' :
                          keyword.opportunities === 'متوسطة' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                          {keyword.opportunities}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="text-blue-600 hover:text-blue-800 p-1" title="تحليل">
                            <i className="ri-bar-chart-line"></i>
                          </button>
                          <button className="text-green-600 hover:text-green-800 p-1" title="تتبع">
                            <i className="ri-eye-line"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Competitors Analysis Tab */}
      {seoToolsTab === 'competitors' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <i className="ri-user-search-line text-purple-600"></i>
                تحليل المنافسين المتقدم
              </h3>
              <button className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap">
                <i className="ri-add-line"></i>
                إضافة منافس
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {competitorData.map((competitor) => (
                <div key={competitor.id} className="border-2 border-gray-200 rounded-xl p-6 hover:border-purple-400 transition-all duration-300">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900">{competitor.name}</h4>
                      <p className="text-gray-600">{competitor.domain}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="bg-blue-100 hover:bg-blue-200 text-blue-600 px-4 py-2 rounded-lg transition-colors whitespace-nowrap">
                        تحليل مفصل
                      </button>
                      <button className="bg-green-100 hover:bg-green-200 text-green-600 px-4 py-2 rounded-lg transition-colors whitespace-nowrap">
                        مقارنة
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Domain Authority</p>
                      <p className="text-2xl font-bold text-blue-600">{competitor.domainAuthority}</p>
                    </div>

                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">الزيارات العضوية</p>
                      <p className="text-2xl font-bold text-green-600">{(competitor.organicTraffic / 1000).toFixed(0)}K</p>
                    </div>

                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">الروابط الخلفية</p>
                      <p className="text-2xl font-bold text-purple-600">{(competitor.backlinks / 1000).toFixed(1)}K</p>
                    </div>

                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">الكلمات المفتاحية</p>
                      <p className="text-2xl font-bold text-orange-600">{(competitor.keywords / 1000).toFixed(1)}K</p>
                    </div>

                    <div className="text-center p-3 bg-pink-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">جودة المحتوى</p>
                      <p className="text-2xl font-bold text-pink-600">{competitor.contentScore}%</p>
                    </div>

                    <div className="text-center p-3 bg-indigo-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">التقييم العام</p>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i key={star} className={`ri-star-${star <= 4 ? 'fill' : 'line'} text-yellow-500`}></i>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Backlinks Tab */}
      {seoToolsTab === 'backlinks' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <i className="ri-links-line text-green-600"></i>
                مراقبة الروابط الخلفية
              </h3>
              <div className="flex gap-3">
                <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap">
                  <i className="ri-refresh-line"></i>
                  فحص جديد
                </button>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap">
                  <i className="ri-download-line"></i>
                  تصدير
                </button>
              </div>
            </div>

            {/* Backlink Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">إجمالي الروابط</p>
                <p className="text-3xl font-bold text-green-600">{backlinkData.length}</p>
                <p className="text-xs text-green-600 mt-1">+12 هذا الشهر</p>
              </div>

              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Dofollow</p>
                <p className="text-3xl font-bold text-blue-600">
                  {backlinkData.filter(b => b.type === 'dofollow').length}
                </p>
                <p className="text-xs text-blue-600 mt-1">نشطة</p>
              </div>

              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">متوسط DA</p>
                <p className="text-3xl font-bold text-purple-600">
                  {Math.round(backlinkData.reduce((sum, b) => sum + b.domainAuthority, 0) / backlinkData.length)}
                </p>
                <p className="text-xs text-purple-600 mt-1">جودة عالية</p>
              </div>

              <div className="bg-red-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">روابط مفقودة</p>
                <p className="text-3xl font-bold text-red-600">
                  {backlinkData.filter(b => b.status === 'lost').length}
                </p>
                <p className="text-xs text-red-600 mt-1">يحتاج متابعة</p>
              </div>
            </div>

            {/* Backlinks Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">المصدر</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الصفحة المستهدفة</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">DA/PA</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">نص الرابط</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">النوع</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">الحالة</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">تاريخ الاكتشاف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {backlinkData.map((backlink) => (
                    <tr key={backlink.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <a href={backlink.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
                          <i className="ri-external-link-line"></i>
                          <span className="truncate max-w-xs">{backlink.sourceUrl}</span>
                        </a>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{backlink.targetUrl}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${backlink.domainAuthority >= 70 ? 'bg-green-100 text-green-800' :
                            backlink.domainAuthority >= 50 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                            DA: {backlink.domainAuthority}
                          </span>
                          <span className="text-xs text-gray-600">PA: {backlink.pageAuthority}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{backlink.anchorText}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${backlink.type === 'dofollow' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                          {backlink.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${backlink.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                          {backlink.status === 'active' ? 'نشط' : 'مفقود'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{backlink.firstSeen}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Site Audit Tab */}
      {seoToolsTab === 'audit' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <i className="ri-search-eye-line text-orange-600"></i>
                فحص شامل للموقع
              </h3>
              <button className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap">
                <i className="ri-refresh-line"></i>
                بدء فحص جديد
              </button>
            </div>

            {/* Issue Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-red-50 rounded-lg p-4 border-l-4 border-red-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">أخطاء حرجة</p>
                    <p className="text-3xl font-bold text-red-600">
                      {siteAuditIssues.filter(i => i.type === 'error').length}
                    </p>
                  </div>
                  <i className="ri-error-warning-line text-4xl text-red-500"></i>
                </div>
              </div>

              <div className="bg-yellow-50 rounded-lg p-4 border-l-4 border-yellow-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">تحذيرات</p>
                    <p className="text-3xl font-bold text-yellow-600">
                      {siteAuditIssues.filter(i => i.type === 'warning').length}
                    </p>
                  </div>
                  <i className="ri-alert-line text-4xl text-yellow-500"></i>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">معلومات</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {siteAuditIssues.filter(i => i.type === 'info').length}
                    </p>
                  </div>
                  <i className="ri-information-line text-4xl text-blue-500"></i>
                </div>
              </div>
            </div>

            {/* Issues List */}
            <div className="space-y-4">
              {siteAuditIssues.map((issue) => (
                <div key={issue.id} className={`border-2 rounded-xl p-6 ${issue.type === 'error' ? 'border-red-200 bg-red-50' :
                  issue.type === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                    'border-blue-200 bg-blue-50'
                  }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${issue.type === 'error' ? 'bg-red-100' :
                        issue.type === 'warning' ? 'bg-yellow-100' :
                          'bg-blue-100'
                        }`}>
                        <i className={`text-2xl ${issue.type === 'error' ? 'ri-error-warning-line text-red-600' :
                          issue.type === 'warning' ? 'ri-alert-line text-yellow-600' :
                            'ri-information-line text-blue-600'
                          }`}></i>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-lg font-bold text-gray-900">{issue.title}</h4>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${issue.priority === 'عاجل' ? 'bg-red-100 text-red-800' :
                            issue.priority === 'متوسط' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                            {issue.priority}
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {issue.category === 'technical' ? 'تقني' :
                              issue.category === 'content' ? 'محتوى' :
                                issue.category === 'performance' ? 'أداء' : 'روابط'}
                          </span>
                        </div>

                        <p className="text-gray-700 mb-3">{issue.description}</p>

                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-600">
                            <i className="ri-file-line ml-1"></i>
                            {issue.affectedPages} صفحات متأثرة
                          </span>
                          <span className={`text-sm font-medium ${issue.impact === 'high' ? 'text-red-600' :
                            issue.impact === 'medium' ? 'text-yellow-600' :
                              'text-blue-600'
                            }`}>
                            <i className="ri-flashlight-line ml-1"></i>
                            تأثير {issue.impact === 'high' ? 'عالي' : issue.impact === 'medium' ? 'متوسط' : 'منخفض'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors whitespace-nowrap">
                        عرض التفاصيل
                      </button>
                      <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors whitespace-nowrap">
                        إصلاح
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Schema Markup Tab */}
      {seoToolsTab === 'schema' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <i className="ri-code-box-line text-indigo-600"></i>
                إدارة Schema Markup
              </h3>
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 whitespace-nowrap">
                <i className="ri-add-line"></i>
                إضافة Schema جديد
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {schemaMarkup.map((schema) => (
                <div key={schema.id} className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-400 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <i className="ri-code-box-line text-2xl text-indigo-600"></i>
                      </div>

                      <div>
                        <h4 className="text-lg font-bold text-gray-900">{schema.type}</h4>
                        <p className="text-sm text-gray-600">{schema.pages}</p>
                        <p className="text-xs text-gray-500 mt-1">آخر تحديث: {schema.lastUpdated}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className={`px-4 py-2 rounded-full text-sm font-medium ${schema.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                        {schema.status === 'active' ? 'نشط' : 'غير نشط'}
                      </span>

                      <div className="flex gap-2">
                        <button className="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded-lg transition-colors">
                          <i className="ri-edit-line"></i>
                        </button>
                        <button className="bg-green-100 hover:bg-green-200 text-green-600 p-2 rounded-lg transition-colors">
                          <i className="ri-eye-line"></i>
                        </button>
                        <button className="bg-purple-100 hover:bg-purple-200 text-purple-600 p-2 rounded-lg transition-colors">
                          <i className="ri-code-line"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Schema Types Guide */}
            <div className="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6">
              <h4 className="text-lg font-bold text-gray-900 mb-4">أنواع Schema الموصى بها</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { type: 'Organization', desc: 'معلومات الشركة', icon: 'ri-building-line' },
                  { type: 'Product', desc: 'صفحات المنتجات', icon: 'ri-shopping-bag-line' },
                  { type: 'Article', desc: 'المقالات والمدونات', icon: 'ri-article-line' },
                  { type: 'FAQPage', desc: 'الأسئلة الشائعة', icon: 'ri-question-answer-line' },
                  { type: 'BreadcrumbList', desc: 'مسار التنقل', icon: 'ri-route-line' },
                  { type: 'Review', desc: 'التقييمات والمراجعات', icon: 'ri-star-line' }
                ].map((item, index) => (
                  <div key={index} className="bg-white p-4 rounded-lg border border-gray-200 hover:border-indigo-400 transition-all duration-300 cursor-pointer">
                    <i className={`${item.icon} text-2xl text-indigo-600 mb-2`}></i>
                    <h5 className="font-semibold text-gray-900">{item.type}</h5>
                    <p className="text-sm text-gray-600">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Local SEO Tab */}
      {seoToolsTab === 'local' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <i className="ri-map-pin-line text-red-600"></i>
              تحسين SEO المحلي
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Google My Business */}
              <div className="border-2 border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-google-line text-blue-600"></i>
                  Google My Business
                </h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">حالة الملف التجاري</span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      نشط ومُحقق
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">التقييمات</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">4.8</span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(i => (
                          <i key={i} className={`ri-star-${i <= 4 ? 'fill' : 'line'} text-yellow-500`}></i>
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">(127)</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">الصور</span>
                    <span className="font-bold text-gray-900">45 صورة</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">المشاهدات (30 يوم)</span>
                    <span className="font-bold text-gray-900">2,340</span>
                  </div>
                </div>
              </div>

              {/* Local Citations */}
              <div className="border-2 border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-map-2-line text-green-600"></i>
                  الإشارات المحلية
                </h4>
                <div className="space-y-4">
                  {[
                    { name: 'Yelp', status: 'verified', color: 'red' },
                    { name: 'Yellow Pages', status: 'verified', color: 'yellow' },
                    { name: 'Bing Places', status: 'pending', color: 'blue' },
                    { name: 'Apple Maps', status: 'verified', color: 'gray' }
                  ].map((citation, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-700 font-medium">{citation.name}</span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${citation.status === 'verified' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                        {citation.status === 'verified' ? 'مُحقق' : 'قيد المراجعة'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Local Keywords */}
            <div className="mt-6 border-2 border-gray-200 rounded-xl p-6">
              <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <i className="ri-search-line text-purple-600"></i>
                الكلمات المفتاحية المحلية
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { keyword: 'برامج في الرياض', rank: 2, searches: 890 },
                  { keyword: 'متجر برامج السعودية', rank: 4, searches: 650 },
                  { keyword: 'شراء office 365 الرياض', rank: 6, searches: 420 }
                ].map((kw, index) => (
                  <div key={index} className="bg-purple-50 rounded-lg p-4">
                    <p className="font-semibold text-gray-900 mb-2">{kw.keyword}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">الترتيب: #{kw.rank}</span>
                      <span className="text-gray-600">{kw.searches} بحث/شهر</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content Optimization Tab */}
      {seoToolsTab === 'content' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <i className="ri-article-line text-green-600"></i>
              أدوات تحسين المحتوى
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: 'محلل قابلية القراءة',
                  desc: 'تحليل سهولة قراءة المحتوى',
                  icon: 'ri-eye-line',
                  color: 'blue'
                },
                {
                  title: 'كثافة الكلمات المفتاحية',
                  desc: 'فحص توزيع الكلمات المفتاحية',
                  icon: 'ri-percent-line',
                  color: 'green'
                },
                {
                  title: 'تحليل العناوين',
                  desc: 'فحص هيكل العناوين H1-H6',
                  icon: 'ri-heading',
                  color: 'purple'
                },
                {
                  title: 'فحص الروابط الداخلية',
                  desc: 'تحليل الربط الداخلي',
                  icon: 'ri-links-line',
                  color: 'orange'
                },
                {
                  title: 'تحسين الصور',
                  desc: 'فحص Alt Text وأحجام الصور',
                  icon: 'ri-image-line',
                  color: 'pink'
                },
                {
                  title: 'محلل المحتوى المكرر',
                  desc: 'اكتشاف المحتوى المكرر',
                  icon: 'ri-file-copy-line',
                  color: 'red'
                }
              ].map((tool, index) => (
                <div key={index} className={`border-2 border-${tool.color}-200 rounded-xl p-6 hover:border-${tool.color}-400 transition-all duration-300 cursor-pointer bg-${tool.color}-50`}>
                  <div className={`w-12 h-12 bg-${tool.color}-100 rounded-lg flex items-center justify-center mb-4`}>
                    <i className={`${tool.icon} text-2xl text-${tool.color}-600`}></i>
                  </div>
                  <h4 className="font-bold text-gray-900 mb-2">{tool.title}</h4>
                  <p className="text-sm text-gray-600 mb-4">{tool.desc}</p>
                  <button className={`w-full bg-${tool.color}-600 hover:bg-${tool.color}-700 text-white py-2 rounded-lg transition-colors whitespace-nowrap`}>
                    بدء التحليل
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Technical SEO Tab */}
      {seoToolsTab === 'technical' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <i className="ri-code-line text-indigo-600"></i>
              SEO التقني المتقدم
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Robots.txt */}
              <div className="border-2 border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-robot-line text-blue-600"></i>
                  Robots.txt
                </h4>
                <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-green-400 mb-4">
                  <pre className="whitespace-pre-wrap">
                    {`User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Sitemap: https://example.com/sitemap.xml`}
                  </pre>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors whitespace-nowrap">
                    تعديل
                  </button>
                  <button className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition-colors whitespace-nowrap">
                    اختبار
                  </button>
                </div>
              </div>

              {/* Sitemap */}
              <div className="border-2 border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-map-line text-green-600"></i>
                  Sitemap.xml
                </h4>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">إجمالي الصفحات</span>
                    <span className="font-bold text-gray-900">127</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">آخر تحديث</span>
                    <span className="font-bold text-gray-900">2024-01-15</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">الحالة</span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      نشط
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition-colors whitespace-nowrap">
                    تحديث
                  </button>
                  <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors whitespace-nowrap">
                    إرسال لـ Google
                  </button>
                </div>
              </div>

              {/* SSL Certificate */}
              <div className="border-2 border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-lock-line text-green-600"></i>
                  شهادة SSL
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <span className="text-gray-700">الحالة</span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium flex items-center gap-2">
                      <i className="ri-check-line"></i>
                      صالحة
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">تاريخ الانتهاء</span>
                    <span className="font-bold text-gray-900">2024-12-31</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">المُصدر</span>
                    <span className="font-bold text-gray-900">Let's Encrypt</span>
                  </div>
                </div>
              </div>

              {/* Canonical URLs */}
              <div className="border-2 border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-link text-purple-600"></i>
                  Canonical URLs
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">صفحات بدون Canonical</span>
                    <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                      3 صفحات
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">Canonical صحيحة</span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      124 صفحة
                    </span>
                  </div>
                  <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg transition-colors whitespace-nowrap">
                    إصلاح المشاكل
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {seoToolsTab === 'analytics' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <i className="ri-line-chart-line text-blue-600"></i>
              تحليلات SEO المتقدمة
            </h3>

            {/* Traffic Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-4 text-white">
                <p className="text-blue-100 text-sm mb-1">الزيارات العضوية</p>
                <p className="text-3xl font-bold">45.2K</p>
                <p className="text-blue-100 text-sm mt-1">+18.5% من الشهر الماضي</p>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-4 text-white">
                <p className="text-green-100 text-sm mb-1">معدل التحويل</p>
                <p className="text-3xl font-bold">3.8%</p>
                <p className="text-green-100 text-sm mt-1">+0.5% من الشهر الماضي</p>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-4 text-white">
                <p className="text-purple-100 text-sm mb-1">متوسط الجلسة</p>
                <p className="text-3xl font-bold">4:32</p>
                <p className="text-purple-100 text-sm mt-1">+12% من الشهر الماضي</p>
              </div>

              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-4 text-white">
                <p className="text-orange-100 text-sm mb-1">معدل الارتداد</p>
                <p className="text-3xl font-bold">42.1%</p>
                <p className="text-orange-100 text-sm mt-1">-5.3% من الشهر الماضي</p>
              </div>
            </div>

            {/* Top Pages */}
            <div className="border-2 border-gray-200 rounded-xl p-6">
              <h4 className="text-lg font-bold text-gray-900 mb-4">أفضل الصفحات أداءً</h4>
              <div className="space-y-3">
                {[
                  { page: '/products/office-365', visits: 12500, conversions: 450, revenue: 13500 },
                  { page: '/products/adobe-cc', visits: 9800, conversions: 380, revenue: 11400 },
                  { page: '/home', visits: 15200, conversions: 520, revenue: 15600 },
                  { page: '/blog/best-software-2024', visits: 7600, conversions: 290, revenue: 8700 }
                ].map((page, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{page.page}</p>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                        <span><i className="ri-eye-line ml-1"></i>{page.visits.toLocaleString()} زيارة</span>
                        <span><i className="ri-shopping-cart-line ml-1"></i>{page.conversions} تحويل</span>
                        <span><i className="ri-money-dollar-circle-line ml-1"></i>${page.revenue.toLocaleString()}</span>
                      </div>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800">
                      <i className="ri-arrow-left-line"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // enhanced sidebar with new sections
  return (
    <div className="min-h-screen bg-gray-100" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-lg border-b-4 border-gradient-to-r from-green-500 via-white to-red-500">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 via-white to-red-600 rounded-xl flex items-center justify-center border-2 border-gray-200">
                <i className="ri-admin-line text-2xl text-gray-800"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">لوحة التحكم الإدارية الشاملة المطورة</h1>
                <p className="text-gray-600">إدارة متكاملة مع CRM ونظام الفريق والنسخ الاحتياطي</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Notifications Badge */}
              <div className="relative">
                <button
                  onClick={() => setActiveTab('notifications')}
                  className="bg-orange-100 hover:bg-orange-200 text-orange-600 p-3 rounded-lg transition-all duration-300 relative"
                >
                  <i className="ri-notification-line text-xl"></i>
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>
              </div>
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-semibold">
                مرحباً، المدير
              </div>
              <button className="bg-red-100 hover:bg-red-200 text-red-600 p-3 rounded-lg transition-all duration-300">
                <i className="ri-logout-box-line text-xl"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          {/* Enhanced Sidebar */}
          <div className="w-80 bg-white rounded-xl shadow-lg p-6 h-fit">
            <nav className="space-y-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'dashboard'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-dashboard-line text-xl"></i>
                لوحة المعلومات الرئيسية
              </button>

              {/* Divider */}
              <div className="border-t border-gray-200 my-4"></div>
              <div className="text-sm font-semibold text-gray-500 px-4 py-2">الإدارة المتكاملة المطورة</div>

              <button
                onClick={() => setActiveTab('team')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'team'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-team-line text-xl"></i>
                إدارة فريق العمل
              </button>

              <button
                onClick={() => setActiveTab('crm')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'crm'
                  ? 'bg-green-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-customer-service-line text-xl"></i>
                نظام CRM المتكامل
              </button>

              <button
                onClick={() => setActiveTab('backup')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'backup'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-database-line text-xl"></i>
                النسخ الاحتياطي
              </button>

              <button
                onClick={() => setActiveTab('notifications')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'notifications'
                  ? 'bg-orange-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-notification-line text-xl"></i>
                نظام التنبيهات
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full mr-auto">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('code-editor')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'code-editor'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-code-line text-xl"></i>
                محرر الأكواد المخصصة
              </button>

              <button
                onClick={() => setActiveTab('content')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'content'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-file-edit-line text-xl"></i>
                إدارة المحتوى
              </button>

              <button
                onClick={() => setActiveTab('financial')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'financial'
                  ? 'bg-green-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-money-dollar-circle-line text-xl"></i>
                التقارير المالية
              </button>

              <button
                onClick={() => setActiveTab('integrations')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'integrations'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-links-line text-xl"></i>
                إدارة التكاملات
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'analytics'
                  ? 'bg-orange-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-bar-chart-line text-xl"></i>
                لوحة التحليلات
              </button>

              <button
                onClick={() => setActiveTab('api')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'api'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-code-line text-xl"></i>
                إدارة API
              </button>

              {/* Divider */}
              <div className="border-t border-gray-200 my-4"></div>
              <div className="text-sm font-semibold text-gray-500 px-4 py-2">أدوات SEO المتقدمة</div>

              <button
                onClick={() => setActiveTab('seo-tools')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'seo-tools'
                  ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-search-eye-line text-xl"></i>
                أدوات تحسين محركات البحث
              </button>

              {/* Divider */}
              <div className="border-t border-gray-200 my-4"></div>
              <div className="text-sm font-semibold text-gray-500 px-4 py-2">الإدارة التقليدية</div>

              <button
                onClick={() => setActiveTab('products')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'products'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-box-3-line text-xl"></i>
                إدارة المنتجات
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'orders'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-shopping-cart-line text-xl"></i>
                إدارة الطلبات
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'users'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-user-line text-xl"></i>
                إدارة المستخدمين
              </button>
              <button
                onClick={() => setActiveTab('pages')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'pages'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-file-text-line text-xl"></i>
                إدارة الصفحات
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full text-right px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center gap-3 ${activeTab === 'settings'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <i className="ri-settings-line text-xl"></i>
                إعدادات الموقع
              </button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'team' && renderTeamManagement()}
            {activeTab === 'crm' && renderCRMSystem()}
            {activeTab === 'backup' && renderBackupSystem()}
            {activeTab === 'notifications' && renderNotificationsSystem()}
            {activeTab === 'code-editor' && renderCustomCodeEditor()}
            {activeTab === 'content' && renderContentManagement()}
            {activeTab === 'financial' && renderFinancialReports()}
            {activeTab === 'integrations' && renderIntegrationsManagement()}
            {activeTab === 'analytics' && renderAnalyticsDashboard()}
            {activeTab === 'api' && renderApiManagement()}
            {activeTab === 'products' && renderProducts()}
            {activeTab === 'orders' && renderOrders()}
            {activeTab === 'users' && renderUsers()}
            {activeTab === 'pages' && renderPages()}
            {activeTab === 'settings' && renderSettings()}
            {activeTab === 'seo-tools' && renderSEOTools()}
          </div>
        </div>
      </div>

      {/* Content Editor Modal */}
      {showContentEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <i className="ri-edit-line text-blue-600 text-4xl"></i>
                  {selectedContent ? 'تعديل المحتوى' : 'إضافة محتوى جديد'}
                </h2>
                <button
                  onClick={() => setShowContentEditor(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Content Editor - Left Side */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Basic Information */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <i className="ri-file-edit-line text-blue-600"></i>
                      معلومات المحتوى الأساسية
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          عنوان المحتوى <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={contentForm.title}
                          onChange={(e) => handleContentFormChange('title', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                          placeholder="أدخل عنوان المحتوى..."
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">نوع المحتوى</label>
                          <select
                            value={contentForm.type}
                            onChange={(e) => handleContentFormChange('type', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="page">صفحة</option>
                            <option value="post">مقال</option>
                            <option value="media">وسائط</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">الحالة</label>
                          <select
                            value={contentForm.status}
                            onChange={(e) => handleContentFormChange('status', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="draft">مسودة</option>
                            <option value="published">منشور</option>
                            <option value="scheduled">مجدول</option>
                            <option value="archived">مؤرشف</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">المؤلف</label>
                          <input
                            type="text"
                            value={contentForm.author}
                            onChange={(e) => handleContentFormChange('author', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">الرابط (Slug)</label>
                        <div className="flex items-center">
                          <span className="bg-gray-100 px-3 py-3 rounded-r-xl border border-gray-300 text-gray-600">
                            /
                          </span>
                          <input
                            type="text"
                            value={contentForm.slug}
                            onChange={(e) => handleContentFormChange('slug', e.target.value)}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-l-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="content-url"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content Editor */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <i className="ri-article-line text-green-600"></i>
                      محرر المحتوى
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">المحتوى الرئيسي</label>
                        <textarea
                          value={contentForm.content}
                          onChange={(e) => handleContentFormChange('content', e.target.value)}
                          rows={15}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          placeholder="اكتب محتواك هنا... يمكنك استخدام HTML للتنسيق"
                        />
                        <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
                          <span>عدد الكلمات: {contentForm.content.split(' ').filter(word => word.length > 0).length}</span>
                          <span>عدد الأحرف: {contentForm.content.length}</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">المقتطف</label>
                        <textarea
                          value={contentForm.excerpt}
                          onChange={(e) => handleContentFormChange('excerpt', e.target.value)}
                          rows={3}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          placeholder="مقتطف قصير عن المحتوى..."
                          maxLength={300}
                        />
                      </div>
                    </div>
                  </div>

                  {/* SEO Settings */}
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <i className="ri-search-eye-line text-blue-600"></i>
                      إعدادات SEO المتقدمة
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          الكلمة المفتاحية الرئيسية
                        </label>
                        <input
                          type="text"
                          value={contentForm.focusKeyword}
                          onChange={(e) => handleContentFormChange('focusKeyword', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="الكلمة المفتاحية الرئيسية..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          عنوان SEO
                        </label>
                        <input
                          type="text"
                          value={contentForm.metaTitle}
                          onChange={(e) => handleContentFormChange('metaTitle', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="عنوان الصفحة في محركات البحث..."
                        />
                        <div className="mt-2 flex items-center justify-between">
                          <div className={`h-2 bg-gray-200 rounded-full flex-1 mr-3 overflow-hidden`}>
                            <div
                              className={`h-full transition-all duration-300 ${contentForm.metaTitle.length <= 60 ? 'bg-green-500' : 'bg-red-500'
                                }`}
                              style={{ width: `${Math.min((contentForm.metaTitle.length / 60) * 100, 100)}%` }}
                            ></div>
                          </div>
                          <span className={`text-sm ${contentForm.metaTitle.length <= 60 ? 'text-green-600' : 'text-red-600'
                            }`}>
                            {contentForm.metaTitle.length}/60
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          وصف SEO
                        </label>
                        <textarea
                          value={contentForm.metaDescription}
                          onChange={(e) => handleContentFormChange('metaDescription', e.target.value)}
                          rows={3}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          placeholder="وصف الصفحة في محركات البحث..."
                        />
                        <div className="mt-2 flex items-center justify-between">
                          <div className={`h-2 bg-gray-200 rounded-full flex-1 mr-3 overflow-hidden`}>
                            <div
                              className={`h-full transition-all duration-300 ${contentForm.metaDescription.length >= 120 && contentForm.metaDescription.length <= 160 ? 'bg-green-500' :
                                contentForm.metaDescription.length < 120 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                              style={{ width: `${Math.min((contentForm.metaDescription.length / 160) * 100, 100)}%` }}
                            ></div>
                          </div>
                          <span className={`text-sm ${contentForm.metaDescription.length >= 120 && contentForm.metaDescription.length <= 160 ? 'text-green-600' :
                            contentForm.metaDescription.length < 120 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                            {contentForm.metaDescription.length}/160
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          الكلمات المفتاحية
                        </label>
                        <input
                          type="text"
                          value={contentForm.metaKeywords}
                          onChange={(e) => handleContentFormChange('metaKeywords', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="كلمة مفتاحية، كلمة أخرى، كلمة ثالثة..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SEO Analyzer - Right Side */}
                <div className="space-y-6">
                  {/* SEO Score */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <i className="ri-dashboard-line text-purple-600"></i>
                      نقاط SEO
                    </h3>

                    <div className="text-center">
                      <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center text-3xl font-bold ${seoScore >= 80 ? 'bg-green-100 text-green-600' :
                        seoScore >= 60 ? 'bg-yellow-100 text-yellow-600' :
                          'bg-red-100 text-red-600'
                        }`}>
                        {seoScore}
                      </div>
                      <p className="mt-3 text-lg font-semibold text-gray-800">
                        {seoScore >= 80 ? 'ممتاز' :
                          seoScore >= 60 ? 'جيد' :
                            seoScore >= 40 ? 'يحتاج تحسين' : 'ضعيف'}
                      </p>
                      <p className="text-sm text-gray-600">نقاط SEO من 100</p>
                    </div>
                  </div>

                  {/* SEO Analysis Details */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <i className="ri-search-line text-green-600"></i>
                      تحليل SEO التفصيلي
                    </h3>

                    <div className="space-y-4">
                      {Object.entries(seoAnalysis).map(([key, analysis]) => (
                        <div key={key} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm ${analysis.status === 'success' ? 'bg-green-500 text-white' :
                            analysis.status === 'warning' ? 'bg-yellow-500 text-white' :
                              analysis.status === 'info' ? 'bg-blue-500 text-white' :
                                'bg-red-500 text-white'
                            }`}>
                            {analysis.status === 'success' ? '✓' :
                              analysis.status === 'warning' ? '!' :
                                analysis.status === 'info' ? 'i' : '✗'}
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-gray-800 text-sm">
                              {key === 'title' ? 'العنوان' :
                                key === 'description' ? 'الوصف' :
                                  key === 'keywords' ? 'الكلمات المفتاحية' :
                                    key === 'content' ? 'المحتوى' :
                                      key === 'headings' ? 'العناوين' :
                                        key === 'links' ? 'الروابط' :
                                          key === 'images' ? 'الصور' :
                                            'قابلية القراءة'}
                            </p>
                            <p className="text-xs text-gray-600 mt-1">{analysis.message}</p>
                            <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
                              <div
                                className={`h-1 rounded-full transition-all duration-300 ${analysis.status === 'success' ? 'bg-green-500' :
                                  analysis.status === 'warning' ? 'bg-yellow-500' :
                                    analysis.status === 'info' ? 'bg-blue-500' :
                                      'bg-red-500'
                                  }`}
                                style={{ width: `${analysis.score}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* SEO Checklist */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <i className="ri-checkbox-line text-blue-600"></i>
                      قائمة فحص SEO
                    </h3>

                    <div className="space-y-3">
                      {[
                        { label: 'عنوان الصفحة موجود', checked: contentForm.metaTitle.length > 0 },
                        { label: 'وصف الصفحة موجود', checked: contentForm.metaDescription.length > 0 },
                        { label: 'الكلمة المفتاحية محددة', checked: contentForm.focusKeyword.length > 0 },
                        { label: 'رابط الصفحة محدد', checked: contentForm.slug.length > 0 },
                        { label: 'المحتوى كافي (300+ كلمة)', checked: contentForm.content.split(' ').length >= 300 },
                        { label: 'عنوان H1 موجود', checked: contentForm.content.includes('<h1') },
                        { label: 'عناوين فرعية موجودة', checked: contentForm.content.includes('<h2') },
                        { label: 'روابط داخلية موجودة', checked: contentForm.content.includes('href=') },
                        { label: 'الصور تحتوي على Alt Text', checked: !contentForm.content.includes('<img') || contentForm.content.includes('alt=') }
                      ].map((item, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${item.checked ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                            }`}>
                            {item.checked ? '✓' : '○'}
                          </div>
                          <span className={`text-sm ${item.checked ? 'text-gray-800' : 'text-gray-500'}`}>
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <i className="ri-magic-line text-orange-600"></i>
                      إجراءات سريعة
                    </h3>

                    <div className="space-y-3">
                      <button
                        onClick={() => {
                          const autoTitle = `${contentForm.title} - دليل شامل 2024`;
                          handleContentFormChange('metaTitle', autoTitle);
                        }}
                        className="w-full text-right px-4 py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors text-sm"
                      >
                        <i className="ri-magic-line ml-2"></i>
                        إنشاء عنوان SEO تلقائي
                      </button>

                      <button
                        onClick={() => {
                          const autoDesc = `اكتشف كل ما تحتاج لمعرفته حول ${contentForm.title}. دليل شامل ومفصل مع أفضل النصائح والممارسات لعام 2024.`;
                          handleContentFormChange('metaDescription', autoDesc);
                        }}
                        className="w-full text-right px-4 py-3 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition-colors text-sm"
                      >
                        <i className="ri-file-text-line ml-2"></i>
                        إنشاء وصف تلقائي
                      </button>

                      <button
                        onClick={() => {
                          const keywords = contentForm.title.split(' ').slice(0, 5).join(', ');
                          handleContentFormChange('metaKeywords', keywords);
                        }}
                        className="w-full text-right px-4 py-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition-colors text-sm"
                      >
                        <i className="ri-key-line ml-2"></i>
                        اقتراح كلمات مفتاحية
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowContentEditor(false)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={() => {
                      handleContentFormChange('status', 'draft');
                      handleSaveContent();
                    }}
                    className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-all duration-300"
                  >
                    حفظ كمسودة
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-600">
                    نقاط SEO: <span className={`font-bold ${seoScore >= 80 ? 'text-green-600' :
                      seoScore >= 60 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>{seoScore}/100</span>
                  </div>
                  <button
                    onClick={() => {
                      handleContentFormChange('status', 'published');
                      handleSaveContent();
                    }}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
                  >
                    <i className="ri-send-plane-line"></i>
                    نشر المحتوى
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Integration Modal */}
      {showAddIntegrationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900">إضافة تكامل جديد</h2>
                <button
                  onClick={() => setShowAddIntegrationModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <div className="mb-6">
                <input
                  type="text"
                  placeholder="البحث عن تكامل..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableIntegrations.map((integration, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-6 hover:bg-blue-50 transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-blue-200">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className="p-2 rounded-lg bg-blue-100">
                          <i className={`${getTypeIcon(integration.type)} text-blue-600 text-xl`}></i>
                        </div>
                        <div className="mr-3">
                          <h3 className="text-lg font-semibold text-gray-900">{integration.name}</h3>
                          <p className="text-sm text-gray-500">
                            {integration.type === 'marketing' ? 'تسويق' :
                              integration.type === 'analytics' ? 'تحليلات' :
                                integration.type === 'communication' ? 'تواصل' :
                                  integration.type === 'payment' ? 'مدفوعات' :
                                    integration.type === 'ecommerce' ? 'تجارة إلكترونية' :
                                      integration.type === 'cloud' ? 'خدمات سحابية' :
                                        integration.type === 'security' ? 'أمان' :
                                          integration.type === 'productivity' ? 'إنتاجية' :
                                            integration.type === 'automation' ? 'أتمتة' :
                                              integration.type === 'crm' ? 'إدارة العملاء' :
                                                integration.type}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-600 mb-4">{integration.description}</p>

                    <button
                      onClick={() => {
                        // Add integration logic here
                        const newIntegration = {
                          id: (integrations.length + 1).toString(),
                          name: integration.name,
                          type: integration.type,
                          status: 'disconnected' as const,
                          description: integration.description
                        };
                        setIntegrations([...integrations, newIntegration]);
                        setShowAddIntegrationModal(false);
                      }}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition-all duration-300"
                    >
                      إضافة التكامل
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">إضافة منتج جديد</h3>
              <button
                onClick={() => setShowAddProduct(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">اسم المنتج</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="أدخل اسم المنتج"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">الفئة</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg pr-8">
                    <option>اختر الفئة</option>
                    <option>Software</option>
                    <option>Design</option>
                    <option>Operating System</option>
                    <option>Engineering</option>
                  </select>
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">السعر</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">المخزون</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">الوصف</label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                  placeholder="أدخل وصف المنتج"
                  maxLength={500}
                ></textarea>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-lg transition-all duration-300"
                >
                  إضافة المنتج
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 rounded-lg font-semibold text-lg transition-all duration-300"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">إضافة مستخدم جديد</h3>
              <button
                onClick={() => setShowAddUser(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">الاسم الكامل</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="أدخل الاسم الكامل"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">البريد الإلكتروني</label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="example@email.com"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">كلمة المرور</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="أدخل كلمة المرور"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">الدور</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg pr-8">
                    <option>اختر الدور</option>
                    <option value="admin">مدير</option>
                    <option value="customer">عميل</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold text-lg transition-all duration-300"
                >
                  إضافة المستخدم
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddUser(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 rounded-lg font-semibold text-lg transition-all duration-300"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Page Modal */}
      {showAddPage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">إضافة صفحة جديدة</h3>
              <button
                onClick={() => setShowAddPage(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">اسم الصفحة</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="أدخل اسم الصفحة"
                  />
                </div>

                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">رابط الصفحة</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="/page-url"
                  />
                </div>
              </div>

              {/* SEO Settings */}
              <div className="bg-blue-50 p-6 rounded-lg">
                <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-search-line text-blue-600"></i>
                  إعدادات SEO
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">عنوان SEO</label>
                    <input
                      type="text"
                      name="metaTitle"
                      defaultValue={selectedPage?.metaTitle || selectedPage?.title}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                      placeholder="عنوان الصفحة في محركات البحث"
                    />
                    <p className="text-sm text-gray-500 mt-1">الحد الأقصى: 60 حرف</p>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">الكلمات المفتاحية</label>
                    <input
                      type="text"
                      name="metaKeywords"
                      defaultValue={selectedPage?.metaKeywords || 'كلمة مفتاحية, كلمة أخرى'}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                      placeholder="كلمة مفتاحية, كلمة أخرى, كلمة ثالثة"
                    />
                    <p className="text-sm text-gray-500 mt-1">افصل بين الكلمات بفاصلة</p>
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-lg font-semibold text-gray-700 mb-2">وصف SEO</label>
                  <textarea
                    name="metaDescription"
                    defaultValue={selectedPage?.metaDescription || 'وصف الصفحة...'}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg resize-none"
                    placeholder="وصف الصفحة في محركات البحث"
                  ></textarea>
                  <p className="text-sm text-gray-500 mt-1">الحد الأقصى: 160 حرف</p>
                </div>
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">محتوى الصفحة</label>
                <textarea
                  name="content"
                  defaultValue={selectedPage?.content || 'محتوى الصفحة...'}
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg resize-none"
                  placeholder="اكتب محتوى الصفحة هنا..."
                ></textarea>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg font-semibold text-lg transition-all duration-300"
                >
                  إضافة الصفحة
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddPage(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 rounded-lg font-semibold text-lg transition-all duration-300"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Site Settings Modal */}
      {showSiteSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">إعدادات الموقع الشاملة</h3>
              <button
                onClick={() => setShowSiteSettings(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>

            {/* Content omitted for brevity; same as earlier settings modal */}
          </div>
        </div>
      )}

      {/* Product Edit Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">تعديل المنتج</h3>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div>
                  <h4 className="text-xl font-semibold text-gray-800">{selectedProduct.name}</h4>
                  <p className="text-gray-600">{selectedProduct.category}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">اسم المنتج</label>
                  <input
                    type="text"
                    defaultValue={selectedProduct.name}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">السعر</label>
                  <input
                    type="number"
                    defaultValue={selectedProduct.price}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">المخزون</label>
                  <input
                    type="number"
                    defaultValue={selectedProduct.stock}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">الحالة</label>
                  <select
                    defaultValue={selectedProduct.status}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg pr-8"
                  >
                    <option value="active">نشط</option>
                    <option value="inactive">غير نشط</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-lg transition-all duration-300">
                  حفظ التغييرات
                </button>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 rounded-lg font-semibold text-lg transition-all duration-300"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">تفاصيل الطلب</h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-800 mb-2">معلومات الطلب</h4>
                  <p><span className="font-medium">رقم الطلب:</span> {selectedOrder.id}</p>
                  <p><span className="font-medium">التاريخ:</span> {selectedOrder.date}</p>
                  <p><span className="font-medium">المبلغ:</span> ${selectedOrder.total}</p>
                  <p><span className="font-medium">عدد المنتجات:</span> {selectedOrder.items}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-800 mb-2">معلومات العميل</h4>
                  <p><span className="font-medium">الاسم:</span> {selectedOrder.customer}</p>
                  <p><span className="font-medium">البريد:</span> {selectedOrder.email}</p>
                  <p><span className="font-medium">الحالة:</span>
                    <span className={`ml-2 px-2 py-1 rounded text-sm ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status === 'pending' ? 'معلق' :
                        selectedOrder.status === 'processing' ? 'قيد المعالجة' :
                          selectedOrder.status === 'shipped' ? 'تم الشحن' :
                            selectedOrder.status === 'delivered' ? 'تم التسليم' : 'ملغي'}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-lg transition-all duration-300">
                  طباعة الفاتورة
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 rounded-lg font-semibold text-lg transition-all duration-300"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Page Modal */}
      {showEditPageModal && selectedPage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900">تعديل الصفحة</h2>
                <button
                  onClick={() => setShowEditPageModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                const pageData: Page = {
                  id: selectedPage.id,
                  name: formData.get('title') as string || selectedPage.name,
                  url: formData.get('url') as string || selectedPage.url,
                  status: (formData.get('status') as 'published' | 'draft') || selectedPage.status,
                  lastModified: new Date().toLocaleDateString('ar-EG'),
                  views: selectedPage.views || 0,
                  title: formData.get('title') as string || undefined,
                  content: formData.get('content') as string || undefined,
                  metaTitle: formData.get('metaTitle') as string || undefined,
                  metaDescription: formData.get('metaDescription') as string || undefined,
                  metaKeywords: formData.get('metaKeywords') as string || undefined,
                  showInMenu: formData.get('showInMenu') === 'on',
                  menuOrder: parseInt(formData.get('menuOrder') as string) || undefined
                };
                handleSavePage(pageData);
              }} className="space-y-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-3">عنوان الصفحة</label>
                    <input
                      type="text"
                      name="title"
                      defaultValue={selectedPage.title}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-3">رابط الصفحة</label>
                    <input
                      type="text"
                      name="url"
                      defaultValue={selectedPage.url}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-3">محتوى الصفحة</label>
                  <textarea
                    name="content"
                    defaultValue={selectedPage.content || 'محتوى الصفحة...'}
                    rows={8}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg resize-none"
                    placeholder="اكتب محتوى الصفحة هنا..."
                  ></textarea>
                </div>

                {/* إعدادات SEO */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i className="ri-search-eye-line text-blue-600"></i>
                    إعدادات SEO
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-lg font-semibold text-gray-700 mb-2">عنوان SEO</label>
                      <input
                        type="text"
                        name="metaTitle"
                        defaultValue={selectedPage.metaTitle || selectedPage.title}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                        placeholder="عنوان الصفحة في محركات البحث"
                      />
                      <p className="text-sm text-gray-500 mt-1">الحد الأقصى: 60 حرف</p>
                    </div>

                    <div>
                      <label className="block text-lg font-semibold text-gray-700 mb-2">وصف SEO</label>
                      <textarea
                        name="metaDescription"
                        defaultValue={selectedPage.metaDescription || 'وصف الصفحة...'}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg resize-none"
                        placeholder="وصف الصفحة في محركات البحث"
                      ></textarea>
                      <p className="text-sm text-gray-500 mt-1">الحد الأقصى: 160 حرف</p>
                    </div>

                    <div>
                      <label className="block text-lg font-semibold text-gray-700 mb-2">الكلمات المفتاحية</label>
                      <input
                        type="text"
                        name="metaKeywords"
                        defaultValue={selectedPage.metaKeywords || 'كلمة مفتاحية, كلمة أخرى'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                        placeholder="كلمة مفتاحية, كلمة أخرى, كلمة ثالثة"
                      />
                      <p className="text-sm text-gray-500 mt-1">افصل بين الكلمات بفاصلة</p>
                    </div>
                  </div>
                </div>

                {/* إعدادات القائمة */}
                <div className="bg-blue-50 p-6 rounded-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i className="ri-menu-line text-blue-600"></i>
                    إعدادات القائمة
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-lg font-semibold text-gray-700 mb-2">حالة الصفحة</label>
                      <select
                        name="status"
                        defaultValue={selectedPage.status}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                      >
                        <option value="منشور">منشور</option>
                        <option value="مسودة">مسودة</option>
                        <option value="مخفي">مخفي</option>
                      </select>
                    </div>

                    <div>
                      <label className="flex items-center gap-3 text-lg font-semibold text-gray-700">
                        <input
                          type="checkbox"
                          name="showInMenu"
                          defaultChecked={selectedPage.showInMenu !== false}
                          className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                        />
                        إظهار في القائمة
                      </label>
                    </div>

                    <div>
                      <label className="block text-lg font-semibold text-gray-700 mb-2">ترتيب القائمة</label>
                      <input
                        type="number"
                        name="menuOrder"
                        defaultValue={selectedPage.menuOrder || 0}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                        min="0"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowEditPageModal(false)}
                    className="px-8 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold text-lg transition-all duration-300"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-lg transition-all duration-300 flex items-center gap-2"
                  >
                    <i className="ri-save-line"></i>
                    حفظ التغييرات
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Modal */}
      {showWhatsAppModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <i className="ri-whatsapp-fill text-green-500 text-4xl"></i>
                  إرسال رسالة واتساب
                </h2>
                <button
                  onClick={() => {
                    setShowWhatsAppModal(false);
                    setSelectedCustomerForWhatsApp(null);
                    setWhatsappMessage('');
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              {/* Customer Selection */}
              {!selectedCustomerForWhatsApp && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">اختر العميل:</h3>
                  <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto">
                    {customers.filter(c => c.whatsapp && c.whatsapp.trim() !== '').map((customer) => (
                      <button
                        key={customer.id}
                        onClick={() => setSelectedCustomerForWhatsApp(customer)}
                        className="text-right p-4 border border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all duration-200"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <i className="ri-user-line text-green-600 text-xl"></i>
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{customer.name}</p>
                            <p className="text-sm text-gray-600">{customer.whatsapp}</p>
                            <p className="text-xs text-gray-500">{customer.country} • {customer.status === 'active' ? 'نشط' : customer.status === 'pending_renewal' ? 'تجديد معلق' : 'منتهي'}</p>
                          </div>
                          <span className="text-2xl">
                            {customer.country === 'مصر' && '🇪🇬'}
                            {customer.country === 'السعودية' && '🇸🇦'}
                            {customer.country === 'الإمارات' && '🇦🇪'}
                            {customer.country === 'الكويت' && '🇰🇼'}
                            {customer.country === 'قطر' && '🇶🇦'}
                            {customer.country === 'البحرين' && '🇧🇭'}
                            {customer.country === 'عمان' && '🇴🇲'}
                            {customer.country === 'الأردن' && '🇯🇴'}
                            {customer.country === 'لبنان' && '🇱🇧'}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Customer Info */}
              {selectedCustomerForWhatsApp && (
                <div className="bg-green-50 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                        {selectedCustomerForWhatsApp.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{selectedCustomerForWhatsApp.name}</h3>
                        <p className="text-gray-600">{selectedCustomerForWhatsApp.whatsapp}</p>
                        <p className="text-sm text-gray-500">
                          {selectedCustomerForWhatsApp.country} •
                          اشتراك {selectedCustomerForWhatsApp.subscriptionType === '1month' ? 'شهر' :
                            selectedCustomerForWhatsApp.subscriptionType === '3months' ? '3 شهور' :
                              selectedCustomerForWhatsApp.subscriptionType === '6months' ? '6 شهور' :
                                selectedCustomerForWhatsApp.subscriptionType === '1year' ? 'سنة' : 'مدى الحياة'} •
                          ينتهي في {selectedCustomerForWhatsApp.subscriptionEnd}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedCustomerForWhatsApp(null)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <i className="ri-close-line text-xl"></i>
                    </button>
                  </div>
                </div>
              )}

              {selectedCustomerForWhatsApp && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      قوالب الرسائل الجاهزة:
                    </label>
                    <div className="space-y-2">
                      {whatsappTemplates.map((template, index) => (
                        <button
                          key={index}
                          onClick={() => setWhatsappMessage(template)}
                          className="w-full text-right p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors duration-200"
                        >
                          <p className="text-sm text-gray-700">{template}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      نص الرسالة:
                    </label>
                    <textarea
                      value={whatsappMessage}
                      onChange={(e) => setWhatsappMessage(e.target.value)}
                      placeholder="اكتب رسالتك هنا... يمكنك استخدام {name} للاسم، {date} للتاريخ، {order} لرقم الطلب"
                      className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                      dir="rtl"
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      المتغيرات المتاحة: {'{name}'} للاسم، {'{date}'} للتاريخ، {'{order}'} لرقم الطلب
                    </p>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={handleSendWhatsApp}
                      disabled={!whatsappMessage.trim()}
                      className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300 whitespace-nowrap"
                    >
                      <i className="ri-send-plane-line text-xl"></i>
                      إرسال الرسالة
                    </button>
                    <button
                      onClick={() => {
                        setShowWhatsAppModal(false);
                        setSelectedCustomerForWhatsApp(null);
                        setWhatsappMessage('');
                      }}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 px-6 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900">إرسال إيميل</h2>
                <button
                  onClick={() => {
                    setShowEmailModal(false);
                    setSelectedCustomerForEmail(null);
                    setEmailSubject('');
                    setEmailMessage('');
                    setSelectedEmailTemplate('');
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              {/* Customer Selection */}
              {!selectedCustomerForEmail && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">اختر العميل:</h3>
                  <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto">
                    {customers.filter(c => c.email && c.email.trim() !== '').map((customer) => (
                      <button
                        key={customer.id}
                        onClick={() => setSelectedCustomerForEmail(customer)}
                        className="text-right p-4 border border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <i className="ri-user-line text-blue-600 text-xl"></i>
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{customer.name}</p>
                            <p className="text-sm text-gray-600">{customer.email}</p>
                            <p className="text-xs text-gray-500">{customer.country} • {customer.status === 'active' ? 'نشط' : customer.status === 'pending_renewal' ? 'تجديد معلق' : 'منتهي'}</p>
                          </div>
                          <span className="text-2xl">
                            {customer.country === 'مصر' && '🇪🇬'}
                            {customer.country === 'السعودية' && '🇸🇦'}
                            {customer.country === 'الإمارات' && '🇦🇪'}
                            {customer.country === 'الكويت' && '🇰🇼'}
                            {customer.country === 'قطر' && '🇶🇦'}
                            {customer.country === 'البحرين' && '🇧🇭'}
                            {customer.country === 'عمان' && '🇴🇲'}
                            {customer.country === 'الأردن' && '🇯🇴'}
                            {customer.country === 'لبنان' && '🇱🇧'}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Customer Info */}
              {selectedCustomerForEmail && (
                <div className="bg-blue-50 rounded-xl p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                        {selectedCustomerForEmail.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{selectedCustomerForEmail.name}</h3>
                        <p className="text-gray-600">{selectedCustomerForEmail.email}</p>
                        <p className="text-sm text-gray-500">
                          اشتراك {selectedCustomerForEmail.subscriptionType === '1month' ? 'شهر' :
                            selectedCustomerForEmail.subscriptionType === '3months' ? '3 شهور' :
                              selectedCustomerForEmail.subscriptionType === '6months' ? '6 شهور' :
                                selectedCustomerForEmail.subscriptionType === '1year' ? 'سنة' : 'مدى الحياة'} -
                          ينتهي في {selectedCustomerForEmail.subscriptionEnd}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedCustomerForEmail(null)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <i className="ri-close-line text-xl"></i>
                    </button>
                  </div>
                </div>
              )}

              {selectedCustomerForEmail && (
                <>
                  {/* Email Templates */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">قوالب الرسائل الجاهزة</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <button
                        onClick={() => handleEmailTemplateSelect('renewal')}
                        className={`p-4 rounded-xl border-2 transition-all ${selectedEmailTemplate === 'renewal'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                          }`}
                      >
                        <i className="ri-time-line text-2xl text-orange-500 mb-2"></i>
                        <p className="font-semibold text-sm">تذكير التجديد</p>
                      </button>

                      <button
                        onClick={() => handleEmailTemplateSelect('order')}
                        className={`p-4 rounded-xl border-2 transition-all ${selectedEmailTemplate === 'order'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                          }`}
                      >
                        <i className="ri-shopping-bag-line text-2xl text-green-500 mb-2"></i>
                        <p className="font-semibold text-sm">تأكيد الطلب</p>
                      </button>

                      <button
                        onClick={() => handleEmailTemplateSelect('offer')}
                        className={`p-4 rounded-xl border-2 transition-all ${selectedEmailTemplate === 'offer'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                          }`}
                      >
                        <i className="ri-gift-line text-2xl text-purple-500 mb-2"></i>
                        <p className="font-semibold text-sm">عروض خاصة</p>
                      </button>

                      <button
                        onClick={() => handleEmailTemplateSelect('support')}
                        className={`p-4 rounded-xl border-2 transition-all ${selectedEmailTemplate === 'support'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                          }`}
                      >
                        <i className="ri-customer-service-line text-2xl text-blue-500 mb-2"></i>
                        <p className="font-semibold text-sm">دعم العملاء</p>
                      </button>
                    </div>
                  </div>

                  {/* Email Form */}
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">موضوع الرسالة</label>
                      <input
                        type="text"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        placeholder="أدخل موضوع الرسالة..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">محتوى الرسالة</label>
                      <textarea
                        value={emailMessage}
                        onChange={(e) => setEmailMessage(e.target.value)}
                        placeholder="اكتب رسالتك هنا..."
                        rows={12}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      />
                      <p className="text-xs text-gray-500 mt-2">
                        يمكنك استخدام المتغيرات: {'{name}'} للاسم، {'{date}'} للتاريخ، {'{order}'} لرقم الطلب، {'{totalSpent}'} لإجمالي الإنفاق
                      </p>
                    </div>

                    <div className="flex gap-4">
                      <button
                        onClick={handleSendEmail}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300 whitespace-nowrap"
                      >
                        <i className="ri-send-plane-line"></i>
                        إرسال الإيميل
                      </button>

                      <button
                        onClick={() => {
                          setShowEmailModal(false);
                          setSelectedCustomerForEmail(null);
                          setEmailSubject('');
                          setEmailMessage('');
                          setSelectedEmailTemplate('');
                        }}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 whitespace-nowrap"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900">إضافة عميل جديد</h2>
                <button
                  onClick={() => setShowAddCustomerModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الاسم الكامل <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newCustomer.name}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="أدخل الاسم الكامل"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      البريد الإلكتروني <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={newCustomer.email}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="example@email.com"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      رقم الهاتف المحمول <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={newCustomer.phone}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+20 123 456 7890"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      رقم واتساب <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={newCustomer.whatsapp}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, whatsapp: e.target.value }))}
                      placeholder="+20 123 456 7890"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      الدولة <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={newCustomer.country}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, country: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
                      required
                    >
                      <option value="مصر">🇪🇬 مصر</option>
                      <option value="السعودية">🇸🇦 السعودية</option>
                      <option value="الإمارات">🇦🇪 الإمارات</option>
                      <option value="الكويت">🇰🇼 الكويت</option>
                      <option value="قطر">🇶🇦 قطر</option>
                      <option value="البحرين">🇧🇭 البحرين</option>
                      <option value="عمان">🇴🇲 عمان</option>
                      <option value="الأردن">🇯🇴 الأردن</option>
                      <option value="لبنان">🇱🇧 لبنان</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      تاريخ الميلاد <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={newCustomer.birthDate}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, birthDate: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">نوع الاشتراك</label>
                    <select
                      value={newCustomer.subscriptionType}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, subscriptionType: e.target.value as '1month' | '3months' | '6months' | '1year' | 'lifetime' }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
                    >
                      <option value="1month">شهر واحد - $29</option>
                      <option value="3months">3 شهور - $79</option>
                      <option value="6months">6 شهور - $149</option>
                      <option value="1year">سنة كاملة - $279</option>
                      <option value="lifetime">مدى الحياة - $499</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">تاريخ الانتهاء</label>
                    <input
                      type="date"
                      value={newCustomer.subscriptionEnd}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, subscriptionEnd: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">إجمالي الإنفاق ($)</label>
                    <input
                      type="number"
                      value={newCustomer.totalSpent}
                      onChange={(e) => setNewCustomer(prev => ({ ...prev, totalSpent: parseFloat(e.target.value) || 0 }))}
                      placeholder="0"
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <i className="ri-information-line text-yellow-600 text-xl mt-1"></i>
                    <div>
                      <h4 className="font-semibold text-yellow-800">ملاحظات مهمة:</h4>
                      <ul className="text-sm text-yellow-700 mt-2 space-y-1">
                        <li>• جميع الحقول المميزة بـ (*) مطلوبة ولا يمكن تركها فارغة</li>
                        <li>• سيتم جدولة رسالة عيد ميلاد تلقائياً عند إدخال تاريخ الميلاد</li>
                        <li>• سيتم إرسال رسالة ترحيب تلقائياً عبر الواتساب أو الإيميل</li>
                        <li>• جميع البيانات محمية ومشفرة وفقاً لمعايير الأمان</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleAddCustomer}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300 whitespace-nowrap"
                  >
                    <i className="ri-user-add-line"></i>
                    إضافة العميل
                  </button>

                  <button
                    onClick={() => setShowAddCustomerModal(false)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 whitespace-nowrap"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Code Modal */}
      {showAddCodeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <i className="ri-code-line text-purple-600"></i>
                  إضافة كود جديد
                </h3>
                <button
                  onClick={() => setShowAddCodeModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <i className="ri-close-line text-xl text-gray-600"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اسم الكود *
                  </label>
                  <input
                    type="text"
                    value={newCode.name}
                    onChange={(e) => setNewCode(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="مثال: مكون البحث المتقدم"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    لغة البرمجة
                  </label>
                  <select
                    value={newCode.language}
                    onChange={(e) => setNewCode(prev => ({ ...prev, language: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    {codeLanguages.map((lang) => (
                      <option key={lang.value} value={lang.value}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    التصنيف
                  </label>
                  <select
                    value={newCode.category}
                    onChange={(e) => setNewCode(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    {codeCategories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    العلامات (مفصولة بفواصل)
                  </label>
                  <input
                    type="text"
                    value={newCode.tags}
                    onChange={(e) => setNewCode(prev => ({ ...prev, tags: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="مثال: react, component, search"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الوصف
                </label>
                <textarea
                  value={newCode.description}
                  onChange={(e) => setNewCode(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="وصف مختصر لوظيفة الكود..."
                />
              </div>

              {/* Code Editor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الكود *
                </label>
                <div className="relative">
                  <textarea
                    value={newCode.code}
                    onChange={(e) => setNewCode(prev => ({ ...prev, code: e.target.value }))}
                    rows={12}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                    placeholder="// اكتب الكود هنا..."
                    style={{ fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace' }}
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-2">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                      {newCode.language}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={newCode.isActive}
                  onChange={(e) => setNewCode(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                  تفعيل الكود فوراً
                </label>
              </div>

              {/* Quick Templates */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  قوالب سريعة
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    {
                      name: 'React Component',
                      code: `import React from 'react';

interface Props {
  // Define your props here
}

const MyComponent: React.FC<Props> = () => {
  return (
    <div>
      {/* Component content */}
    </div>
  );
};

export default MyComponent;`
                    },
                    {
                      name: 'Custom Hook',
                      code: `import { useState, useEffect } from 'react';

const useCustomHook = () => {
  const [state, setState] = useState(null);

  useEffect(() => {
    // Hook logic here
  }, []);

  return { state, setState };
};

export default useCustomHook;`
                    },
                    {
                      name: 'API Function',
                      code: `const apiCall = async (endpoint: string, options?: RequestInit) => {
  try {
    const response = await fetch(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error('API call failed');
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};`
                    },
                    {
                      name: 'CSS Animation',
                      code: `@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in-up {
  animation: fadeInUp 0.6s ease-out forwards;
}

.hover-scale {
  transition: transform 0.3s ease;
}

.hover-scale:hover {
  transform: scale(1.05);
}`
                    }
                  ].map((template, index) => (
                    <button
                      key={index}
                      onClick={() => setNewCode(prev => ({ ...prev, code: template.code }))}
                      className="p-3 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors text-sm"
                    >
                      {template.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowAddCodeModal(false)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                إلغاء
              </button>
              <button
                onClick={handleAddCode}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <i className="ri-save-line"></i>
                حفظ الكود
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Backup Creation Modal */}
      {showBackupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <i className="ri-database-2-line text-blue-600 text-4xl"></i>
                  إنشاء نسخة احتياطية جديدة
                </h2>
                <button
                  onClick={() => setShowBackupModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <div className="mb-8">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                  <div className="flex items-start gap-3">
                    <i className="ri-information-line text-blue-600 text-2xl mt-1"></i>
                    <div>
                      <h3 className="font-bold text-blue-900 text-lg mb-2">معلومات مهمة حول النسخ الاحتياطية</h3>
                      <ul className="text-blue-800 space-y-1">
                        <li>• يتم إنشاء النسخ الاحتياطية تلقائياً كل يوم في الساعة 2:00 صباحاً</li>
                        <li>• جميع النسخ محفوظة بتشفير AES-256 لضمان الأمان</li>
                        <li>• يمكن استعادة أي نسخة احتياطية خلال دقائق معدودة</li>
                        <li>• النسخ الاحتياطية محفوظة في خوادم متعددة لضمان الموثوقية</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Full Backup */}
                <div className="border-2 border-purple-200 rounded-xl p-6 hover:border-purple-400 hover:bg-purple-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleCreateBackup('full')}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                      <i className="ri-database-2-line text-purple-600 text-3xl"></i>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">~2.8 GB</div>
                      <div className="text-sm text-gray-500">الحجم المتوقع</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">نسخة احتياطية كاملة</h3>
                  <p className="text-gray-600 mb-4">تشمل جميع البيانات، الملفات، الإعدادات، وقاعدة البيانات</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>الوقت المتوقع: 15-20 دقيقة</span>
                    <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full">موصى به</span>
                  </div>
                </div>

                {/* Database Backup */}
                <div className="border-2 border-blue-200 rounded-xl p-6 hover:border-blue-400 hover:bg-blue-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleCreateBackup('database')}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <i className="ri-database-line text-blue-600 text-3xl"></i>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">~520 MB</div>
                      <div className="text-sm text-gray-500">الحجم المتوقع</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">نسخة قاعدة البيانات</h3>
                  <p className="text-gray-600 mb-4">تشمل جميع البيانات والجداول فقط</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>الوقت المتوقع: 3-5 دقائق</span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">سريع</span>
                  </div>
                </div>

                {/* Files Backup */}
                <div className="border-2 border-green-200 rounded-xl p-6 hover:border-green-400 hover:bg-green-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleCreateBackup('files')}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition-colors">
                      <i className="ri-folder-line text-green-600 text-3xl"></i>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">~1.9 GB</div>
                      <div className="text-sm text-gray-500">الحجم المتوقع</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">نسخة الملفات والوسائط</h3>
                  <p className="text-gray-600 mb-4">تشمل جميع الصور، المستندات، والملفات المرفوعة</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>الوقت المتوقع: 8-12 دقيقة</span>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">متوسط</span>
                  </div>
                </div>

                {/* Settings Backup */}
                <div className="border-2 border-orange-200 rounded-xl p-6 hover:border-orange-400 hover:bg-orange-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleCreateBackup('settings')}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                      <i className="ri-settings-line text-orange-600 text-3xl"></i>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-orange-600">~45 MB</div>
                      <div className="text-sm text-gray-500">الحجم المتوقع</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">نسخة الإعدادات</h3>
                  <p className="text-gray-600 mb-4">تشمل إعدادات النظام والتكوينات فقط</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>الوقت المتوقع: 1-2 دقيقة</span>
                    <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full">فوري</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-time-line text-gray-600"></i>
                  آخر النسخ الاحتياطية
                </h3>
                <div className="space-y-3">
                  {backups.slice(0, 3).map((backup) => (
                    <div key={backup.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${backup.type === 'full' ? 'bg-purple-100' :
                          backup.type === 'database' ? 'bg-blue-100' :
                            backup.type === 'files' ? 'bg-green-100' : 'bg-orange-100'
                          }`}>
                          <i className={`${backup.type === 'full' ? 'ri-database-2-line text-purple-600' :
                            backup.type === 'database' ? 'ri-database-line text-blue-600' :
                              backup.type === 'files' ? 'ri-folder-line text-green-600' :
                                'ri-settings-line text-orange-600'
                            }`}></i>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{backup.name}</p>
                          <p className="text-sm text-gray-500">{backup.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{backup.size}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${backup.status === 'completed' ? 'bg-green-100 text-green-800' :
                          backup.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                          {backup.status === 'completed' ? 'مكتملة' :
                            backup.status === 'in_progress' ? 'جاري' : 'فشلت'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-8">
                <button
                  onClick={() => setShowBackupModal(false)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => {
                    setShowBackupModal(false);
                    alert('تم جدولة النسخة الاحتياطية بنجاح! ستتلقى إشعاراً عند اكتمالها.');
                  }}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
                >
                  <i className="ri-calendar-schedule-line"></i>
                  جدولة تلقائية
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Handle backup creation function */}
      {showBackupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <i className="ri-database-2-line text-blue-600 text-4xl"></i>
                  إنشاء نسخة احتياطية جديدة
                </h2>
                <button
                  onClick={() => setShowBackupModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <div className="mb-8">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                  <div className="flex items-start gap-3">
                    <i className="ri-information-line text-blue-600 text-2xl mt-1"></i>
                    <div>
                      <h3 className="font-bold text-blue-900 text-lg mb-2">معلومات مهمة حول النسخ الاحتياطية</h3>
                      <ul className="text-blue-800 space-y-1">
                        <li>• يتم إنشاء النسخ الاحتياطية تلقائياً كل يوم في الساعة 2:00 صباحاً</li>
                        <li>• جميع النسخ محفوظة بتشفير AES-256 لضمان الأمان</li>
                        <li>• يمكن استعادة أي نسخة احتياطية خلال دقائق معدودة</li>
                        <li>• النسخ الاحتياطية محفوظة في خوادم متعددة لضمان الموثوقية</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Full Backup */}
                <div className="border-2 border-purple-200 rounded-xl p-6 hover:border-purple-400 hover:bg-purple-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleCreateBackup('full')}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                      <i className="ri-database-2-line text-purple-600 text-3xl"></i>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">~2.8 GB</div>
                      <div className="text-sm text-gray-500">الحجم المتوقع</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">نسخة احتياطية كاملة</h3>
                  <p className="text-gray-600 mb-4">تشمل جميع البيانات، الملفات، الإعدادات، وقاعدة البيانات</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>الوقت المتوقع: 15-20 دقيقة</span>
                    <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full">موصى به</span>
                  </div>
                </div>

                {/* Database Backup */}
                <div className="border-2 border-blue-200 rounded-xl p-6 hover:border-blue-400 hover:bg-blue-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleCreateBackup('database')}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <i className="ri-database-line text-blue-600 text-3xl"></i>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">~520 MB</div>
                      <div className="text-sm text-gray-500">الحجم المتوقع</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">نسخة قاعدة البيانات</h3>
                  <p className="text-gray-600 mb-4">تشمل جميع البيانات والجداول فقط</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>الوقت المتوقع: 3-5 دقائق</span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">سريع</span>
                  </div>
                </div>

                {/* Files Backup */}
                <div className="border-2 border-green-200 rounded-xl p-6 hover:border-green-400 hover:bg-green-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleCreateBackup('files')}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition-colors">
                      <i className="ri-folder-line text-green-600 text-3xl"></i>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">~1.9 GB</div>
                      <div className="text-sm text-gray-500">الحجم المتوقع</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">نسخة الملفات والوسائط</h3>
                  <p className="text-gray-600 mb-4">تشمل جميع الصور، المستندات، والملفات المرفوعة</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>الوقت المتوقع: 8-12 دقيقة</span>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">متوسط</span>
                  </div>
                </div>

                {/* Settings Backup */}
                <div className="border-2 border-orange-200 rounded-xl p-6 hover:border-orange-400 hover:bg-orange-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleCreateBackup('settings')}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                      <i className="ri-settings-line text-orange-600 text-3xl"></i>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-orange-600">~45 MB</div>
                      <div className="text-sm text-gray-500">الحجم المتوقع</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">نسخة الإعدادات</h3>
                  <p className="text-gray-600 mb-4">تشمل إعدادات النظام والتكوينات فقط</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>الوقت المتوقع: 1-2 دقيقة</span>
                    <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full">فوري</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-time-line text-gray-600"></i>
                  آخر النسخ الاحتياطية
                </h3>
                <div className="space-y-3">
                  {backups.slice(0, 3).map((backup) => (
                    <div key={backup.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${backup.type === 'full' ? 'bg-purple-100' :
                          backup.type === 'database' ? 'bg-blue-100' :
                            backup.type === 'files' ? 'bg-green-100' : 'bg-orange-100'
                          }`}>
                          <i className={`${backup.type === 'full' ? 'ri-database-2-line text-purple-600' :
                            backup.type === 'database' ? 'ri-database-line text-blue-600' :
                              backup.type === 'files' ? 'ri-folder-line text-green-600' :
                                'ri-settings-line text-orange-600'
                            }`}></i>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{backup.name}</p>
                          <p className="text-sm text-gray-500">{backup.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{backup.size}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${backup.status === 'completed' ? 'bg-green-100 text-green-800' :
                          backup.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                          {backup.status === 'completed' ? 'مكتملة' :
                            backup.status === 'in_progress' ? 'جاري' : 'فشلت'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-8">
                <button
                  onClick={() => setShowBackupModal(false)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => {
                    setShowBackupModal(false);
                    alert('تم جدولة النسخة الاحتياطية بنجاح! ستتلقى إشعاراً عند اكتمالها.');
                  }}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
                >
                  <i className="ri-calendar-schedule-line"></i>
                  جدولة تلقائية
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                  <i className="ri-calendar-schedule-line text-green-600"></i>
                  إدارة الجدولة التلقائية
                </h3>
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              {/* Current Schedules */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <i className="ri-list-check text-blue-600"></i>
                  المهام المجدولة حالياً
                </h4>
                <div className="space-y-4">
                  {schedules.map((schedule) => (
                    <div key={schedule.id} className="bg-gray-50 rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${schedule.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                        <div>
                          <h5 className="font-semibold text-gray-800">{schedule.name}</h5>
                          <p className="text-sm text-gray-600">
                            {schedule.frequency === 'daily' ? 'يومياً' :
                              schedule.frequency === 'weekly' ? 'أسبوعياً' : 'شهرياً'}
                            في {schedule.time}
                          </p>
                          <p className="text-xs text-gray-500">
                            آخر تشغيل: {schedule.lastRun} | التشغيل التالي: {schedule.nextRun}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleScheduleStatus(schedule.id)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${schedule.status === 'active'
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                            }`}
                        >
                          {schedule.status === 'active' ? 'إيقاف' : 'تفعيل'}
                        </button>
                        <button
                          onClick={() => deleteSchedule(schedule.id)}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add New Schedule */}
              <div className="border-t pt-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <i className="ri-add-circle-line text-green-600"></i>
                  إضافة مهمة جديدة
                </h4>
                <ScheduleForm onSubmit={handleScheduleTask} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notification Settings Modal */}
      {showNotificationSettingsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <i className="ri-notification-3-line text-orange-600 text-4xl"></i>
                  إعدادات التنبيهات المتقدمة
                </h2>
                <button
                  onClick={() => setShowNotificationSettingsModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Email Notifications */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <i className="ri-mail-line text-blue-600 text-2xl"></i>
                    تنبيهات البريد الإلكتروني
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 font-medium">تفعيل تنبيهات الإيميل</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.email.enabled}
                          onChange={(e) => handleNotificationSettingChange('email', 'enabled', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    {notificationSettings.email.enabled && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تذكيرات التجديد</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.email.renewalReminders}
                            onChange={(e) => handleNotificationSettingChange('email', 'renewalReminders', e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تنبيهات الأمان</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.email.securityAlerts}
                            onChange={(e) => handleNotificationSettingChange('email', 'securityAlerts', e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تحديثات النظام</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.email.systemUpdates}
                            onChange={(e) => handleNotificationSettingChange('email', 'systemUpdates', e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">رسائل تسويقية</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.email.marketingEmails}
                            onChange={(e) => handleNotificationSettingChange('email', 'marketingEmails', e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تقارير يومية</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.email.dailyReports}
                            onChange={(e) => handleNotificationSettingChange('email', 'dailyReports', e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تقارير أسبوعية</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.email.weeklyReports}
                            onChange={(e) => handleNotificationSettingChange('email', 'weeklyReports', e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تقارير شهرية</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.email.monthlyReports}
                            onChange={(e) => handleNotificationSettingChange('email', 'monthlyReports', e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* SMS Notifications */}
                <div className="bg-green-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <i className="ri-message-line text-green-600 text-2xl"></i>
                    تنبيهات الرسائل النصية
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 font-medium">تفعيل الرسائل النصية</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.sms.enabled}
                          onChange={(e) => handleNotificationSettingChange('sms', 'enabled', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                      </label>
                    </div>

                    {notificationSettings.sms.enabled && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تذكيرات التجديد</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.sms.renewalReminders}
                            onChange={(e) => handleNotificationSettingChange('sms', 'renewalReminders', e.target.checked)}
                            className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تنبيهات الأمان</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.sms.securityAlerts}
                            onChange={(e) => handleNotificationSettingChange('sms', 'securityAlerts', e.target.checked)}
                            className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تحديثات النظام</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.sms.systemUpdates}
                            onChange={(e) => handleNotificationSettingChange('sms', 'systemUpdates', e.target.checked)}
                            className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">الطوارئ فقط</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.sms.emergencyOnly}
                            onChange={(e) => handleNotificationSettingChange('sms', 'emergencyOnly', e.target.checked)}
                            className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Push Notifications */}
                <div className="bg-purple-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <i className="ri-notification-2-line text-purple-600 text-2xl"></i>
                    التنبيهات الفورية
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 font-medium">تفعيل التنبيهات الفورية</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.push.enabled}
                          onChange={(e) => handleNotificationSettingChange('push', 'enabled', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                      </label>
                    </div>

                    {notificationSettings.push.enabled && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تذكيرات التجديد</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.push.renewalReminders}
                            onChange={(e) => handleNotificationSettingChange('push', 'renewalReminders', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تنبيهات الأمان</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.push.securityAlerts}
                            onChange={(e) => handleNotificationSettingChange('push', 'securityAlerts', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تحديثات النظام</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.push.systemUpdates}
                            onChange={(e) => handleNotificationSettingChange('push', 'systemUpdates', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">طلبات جديدة</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.push.newOrders}
                            onChange={(e) => handleNotificationSettingChange('push', 'newOrders', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">عملاء جدد</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.push.newCustomers}
                            onChange={(e) => handleNotificationSettingChange('push', 'newCustomers', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">نفاد المخزون</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.push.lowStock}
                            onChange={(e) => handleNotificationSettingChange('push', 'lowStock', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* WhatsApp Notifications */}
                <div className="bg-green-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <i className="ri-whatsapp-line text-green-600 text-2xl"></i>
                    تنبيهات واتساب
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 font-medium">تفعيل تنبيهات واتساب</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.whatsapp.enabled}
                          onChange={(e) => handleNotificationSettingChange('whatsapp', 'enabled', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                      </label>
                    </div>

                    {notificationSettings.whatsapp.enabled && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تذكيرات التجديد</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.whatsapp.renewalReminders}
                            onChange={(e) => handleNotificationSettingChange('whatsapp', 'renewalReminders', e.target.checked)}
                            className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">تنبيهات الأمان</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.whatsapp.securityAlerts}
                            onChange={(e) => handleNotificationSettingChange('whatsapp', 'securityAlerts', e.target.checked)}
                            className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">رسائل تسويقية</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.whatsapp.marketingMessages}
                            onChange={(e) => handleNotificationSettingChange('whatsapp', 'marketingMessages', e.target.checked)}
                            className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">دعم العملاء</span>
                          <input
                            type="checkbox"
                            checked={notificationSettings.whatsapp.customerSupport}
                            onChange={(e) => handleNotificationSettingChange('whatsapp', 'customerSupport', e.target.checked)}
                            className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Schedule Settings */}
              <div className="mt-8 bg-gray-50 rounded-xl p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <i className="ri-time-line text-gray-600 text-2xl"></i>
                  إعدادات الجدولة والتوقيت
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Working Hours */}
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-4">ساعات العمل</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">تفعيل ساعات العمل</span>
                        <input
                          type="checkbox"
                          checked={notificationSettings.schedule.workingHours.enabled}
                          onChange={(e) => handleNotificationSettingChange('schedule', 'workingHours', {
                            ...notificationSettings.schedule.workingHours,
                            enabled: e.target.checked
                          })}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </div>
                      {notificationSettings.schedule.workingHours.enabled && (
                        <>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">بداية العمل</label>
                            <input
                              type="time"
                              value={notificationSettings.schedule.workingHours.start}
                              onChange={(e) => handleWorkingHoursChange('start', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">نهاية العمل</label>
                            <input
                              type="time"
                              value={notificationSettings.schedule.workingHours.end}
                              onChange={(e) => handleWorkingHoursChange('end', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">المنطقة الزمنية</label>
                            <select
                              value={notificationSettings.schedule.workingHours.timezone}
                              onChange={(e) => handleWorkingHoursChange('timezone', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="Asia/Riyadh">الرياض (GMT+3)</option>
                              <option value="Asia/Dubai">دبي (GMT+4)</option>
                              <option value="Africa/Cairo">القاهرة (GMT+2)</option>
                              <option value="Asia/Kuwait">الكويت (GMT+3)</option>
                              <option value="Asia/Qatar">الدوحة (GMT+3)</option>
                            </select>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Weekend Settings */}
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-4">إعدادات نهاية الأسبوع</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">تفعيل إعدادات نهاية الأسبوع</span>
                        <input
                          type="checkbox"
                          checked={notificationSettings.schedule.weekends.enabled}
                          onChange={(e) => handleNotificationSettingChange('schedule', 'weekends', {
                            ...notificationSettings.schedule.weekends,
                            enabled: e.target.checked
                          })}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </div>
                      {notificationSettings.schedule.weekends.enabled && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">السبت</span>
                            <input
                              type="checkbox"
                              checked={notificationSettings.schedule.weekends.saturday}
                              onChange={(e) => handleWeekendChange('saturday', e.target.checked)}
                              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">الأحد</span>
                            <input
                              type="checkbox"
                              checked={notificationSettings.schedule.weekends.sunday}
                              onChange={(e) => handleWeekendChange('sunday', e.target.checked)}
                              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">الجمعة</span>
                            <input
                              type="checkbox"
                              checked={notificationSettings.schedule.weekends.friday}
                              onChange={(e) => handleWeekendChange('friday', e.target.checked)}
                              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Advanced Settings */}
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-4">إعدادات متقدمة</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">تنبيهات فورية</span>
                        <input
                          type="checkbox"
                          checked={notificationSettings.advanced.frequency.immediate}
                          onChange={(e) => handleNotificationSettingChange('advanced', 'frequency', {
                            ...notificationSettings.advanced.frequency,
                            immediate: e.target.checked
                          })}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">ملخص يومي</span>
                        <input
                          type="checkbox"
                          checked={notificationSettings.advanced.frequency.digest}
                          onChange={(e) => handleNotificationSettingChange('advanced', 'frequency', {
                            ...notificationSettings.advanced.frequency,
                            digest: e.target.checked
                          })}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </div>
                      {notificationSettings.advanced.frequency.digest && (
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">وقت الملخص</label>
                          <input
                            type="time"
                            value={notificationSettings.advanced.frequency.digestTime}
                            onChange={(e) => handleNotificationSettingChange('advanced', 'frequency', {
                              ...notificationSettings.advanced.frequency,
                              digestTime: e.target.value
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">اختيار تلقائي للقناة</span>
                        <input
                          type="checkbox"
                          checked={notificationSettings.advanced.channels.autoSelect}
                          onChange={(e) => handleNotificationSettingChange('advanced', 'channels', {
                            ...notificationSettings.advanced.channels,
                            autoSelect: e.target.checked
                          })}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={resetNotificationSettings}
                  className="px-6 py-3 border border-red-300 text-red-700 rounded-xl font-semibold hover:bg-red-50 transition-all duration-300 flex items-center gap-2"
                >
                  <i className="ri-refresh-line"></i>
                  إعادة تعيين
                </button>

                <div className="flex gap-4">
                  <button
                    onClick={() => setShowNotificationSettingsModal(false)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={saveNotificationSettings}
                    className="px-8 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
                  >
                    <i className="ri-save-line"></i>
                    حفظ الإعدادات
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Schedule Form Component
const ScheduleForm = ({ onSubmit }: { onSubmit: (data: any) => void }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'backup',
    frequency: 'daily',
    time: '02:00',
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim()) {
      onSubmit(formData);
      setFormData({
        name: '',
        type: 'backup',
        frequency: 'daily',
        time: '02:00',
        description: ''
      });
    }
  };

  const taskTypes = [
    { value: 'backup', label: 'نسخة احتياطية', icon: 'ri-database-2-line', color: 'text-blue-600' },
    { value: 'report', label: 'تقرير', icon: 'ri-file-chart-line', color: 'text-green-600' },
    { value: 'maintenance', label: 'صيانة', icon: 'ri-tools-line', color: 'text-orange-600' },
    { value: 'cleanup', label: 'تنظيف', icon: 'ri-delete-bin-line', color: 'text-red-600' }
  ];

  const frequencies = [
    { value: 'daily', label: 'يومياً' },
    { value: 'weekly', label: 'أسبوعياً' },
    { value: 'monthly', label: 'شهرياً' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            اسم المهمة
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="أدخل اسم المهمة"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            نوع المهمة
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {taskTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            التكرار
          </label>
          <select
            value={formData.frequency}
            onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {frequencies.map((freq) => (
              <option key={freq.value} value={freq.value}>
                {freq.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            وقت التنفيذ
          </label>
          <input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          وصف المهمة (اختياري)
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="أدخل وصف المهمة..."
        />
      </div>

      <div className="flex justify-end gap-4">
        <button
          type="submit"
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300"
        >
          <i className="ri-add-line"></i>
          إضافة المهمة
        </button>
      </div>
    </form>
  );
}