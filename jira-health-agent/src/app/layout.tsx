import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Agente Jira - Governança Ágil",
    description: "Health Check Automatizado e Métricas de Fluxo",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
            <body className={`font-sans antialiased bg-background text-foreground min-h-screen`}>
                {children}
            </body>
        </html>
    );
}
