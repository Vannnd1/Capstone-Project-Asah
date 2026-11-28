import React, { useState } from "react";
import {
  BrainCircuit,
  Target,
  Zap,
  TrendingUp,
} from "lucide-react";
import AuthModal from "../components/AuthModal";
import QuickAppearanceControls from "../components/QuickAppearanceControls";
import { useApp } from "../context/AppContext";

const LandingPage = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [initialMode, setInitialMode] = useState("login");
  const { t } = useApp();

  const handleOpenAuthModal = (mode) => {
    setInitialMode(mode);
    setShowAuthModal(true);
  };

  const handleCloseAuthModal = () => {
    setShowAuthModal(false);
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
  };

  const features = [
    {
      icon: Target,
      title: t("landing_feat_1_title"),
      desc: t("landing_feat_1_desc"),
    },
    {
      icon: TrendingUp,
      title: t("landing_feat_2_title"),
      desc: t("landing_feat_2_desc"),
    },
    {
      icon: Zap,
      title: t("landing_feat_3_title"),
      desc: t("landing_feat_3_desc"),
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-sans flex flex-col transition-colors duration-300">
      {/* 1. Navbar */}
      <nav className="w-full border-b border-gray-100 dark:border-gray-800 bg-white/85 dark:bg-gray-900/85 backdrop-blur-sm fixed top-0 z-50 transition-colors">
        <div className="flex justify-between items-center px-6 md:px-12 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <BrainCircuit size={24} />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">{t("app_name")}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* TOMBOL: MASUK */}
            <button
              onClick={() => handleOpenAuthModal("login")}
              className="px-5 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 border border-blue-600 dark:border-blue-500 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40 transition"
            >
              {t("landing_login_btn")}
            </button>
          </div>
        </div>
      </nav>

      {/* 2. Hero Content */}
      <header className="flex-1 flex flex-col justify-center items-center text-center px-6 pt-32 pb-20">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block px-4 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-semibold mb-6 border border-blue-100 dark:border-blue-800">
            {t("landing_badge")}
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white mb-6 leading-tight">
            {t("landing_hero_title_1")}
            <span className="text-blue-600 dark:text-blue-400">{t("landing_hero_title_2")}</span>
          </h1>
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-10">
            {t("landing_hero_desc")}
          </p>

          <div className="h-4"></div>
        </div>
      </header>

      {/* 3. Bagian Fitur */}
      <section
        id="features"
        className="py-20 bg-gray-50 dark:bg-gray-800/50 border-t border-b border-gray-100 dark:border-gray-800 transition-colors"
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">{t("landing_features_title")}</h2>
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-12 max-w-2xl mx-auto">
            {t("landing_features_desc")}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 transform hover:scale-[1.02] transition duration-300 text-left"
              >
                <div className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 p-3 inline-block rounded-xl mb-4">
                  <feature.icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-500 dark:text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Footer CTA */}
      <footer className="py-12 pb-24 sm:pb-14 bg-gray-900 dark:bg-gray-950 text-white text-center border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-bold mb-4">
            {t("landing_cta_title")}
          </h2>
          {/* TOMBOL 2: DAFTAR SEKARANG */}
          <button
            onClick={() => handleOpenAuthModal("register")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition"
          >
            {t("landing_cta_btn")}
          </button>
          <p className="text-sm text-gray-400 mt-6">
            &copy; {new Date().getFullYear()} AI Learning Insight. All rights
            reserved.
          </p>
        </div>
      </footer>

      {/* Kontrol Translate & Light/Dark Mode di Kiri Bawah */}
      <QuickAppearanceControls variant="floating" />

      {/* 5. Komponen Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onLogin={handleAuthSuccess}
          onClose={handleCloseAuthModal}
          initialMode={initialMode}
        />
      )}
    </div>
  );
};

export default LandingPage;
