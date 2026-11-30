import FloatingActions from '@/components/floating-actions';

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            {children}
            <FloatingActions />
        </>
    );
}
