import CategoryForm from '@/components/categories/CategoryForm';
import Link from 'next/link';

export const metadata = {
  title: 'Add New Category - Admin',
};

export default function NewCategoryPage() {
  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-sand-600 mb-4">
          <Link href="/admin/categories" className="hover:text-primary-600">
            Categories
          </Link>
          <span>/</span>
          <span className="text-sand-900">New Category</span>
        </div>
        <h1 className="text-4xl font-serif font-semibold text-sand-900">Add New Category</h1>
      </div>

      {/* Form */}
      <CategoryForm />
    </div>
  );
}
