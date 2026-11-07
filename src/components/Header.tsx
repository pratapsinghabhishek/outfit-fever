import React, { useState } from 'react';
import { Marketplace, MARKETPLACES } from '../types';
import { Search, Menu, X, ChevronDown } from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  selectedMarketplace: Marketplace;
  onSelectMarketplace: (m: Marketplace) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  onNavigate,
  selectedMarketplace,
  onSelectMarketplace,
  searchQuery,
  onSearchChange,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [marketDropdownOpen, setMarketDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const activeMarket = MARKETPLACES[selectedMarketplace] || MARKETPLACES.IN;

  const navLinks = [
    { label: 'Men', path: '/men' },
    { label: 'Women', path: '/women' },
    { label: 'Collections', path: '/collections' },
    { label: 'Combo Sets', path: '/combos' },
    { label: 'About', path: '/about' },
  ];

  const handleNav = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F6F1E8]/95 backdrop-blur-md border-b border-[#E7DFD1] transition-all duration-200">
      {/* Top micro banner: Amazon Affiliate statement & Selected Marketplace */}
      <div className="seasonal-topbar bg-[#171717] text-[#F6F1E8] text-[11px] py-1.5 px-4 tracking-wider uppercase flex items-center justify-between font-sans">
        <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="seasonal-dot w-1.5 h-1.5 rounded-full bg-[#F36A2E] animate-pulse"></span>
          <span className="hidden sm:inline font-medium text-xs tracking-widest text-[#E8DFD1]">
            Curated Fashion Discovery & Amazon Picks
          </span>
          <span className="sm:hidden font-semibold text-[10px] tracking-wider text-[#E8DFD1]">
            OUTFIT FEVER • AMAZON PICKS
          </span>
          <span className="hidden md:inline text-neutral-400">|</span>
          <span className="hidden md:inline text-[10px] text-neutral-300">
            Direct Amazon product links. No cart or on-site payments.
          </span>
        </div>

        {/* Quick Country Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => setMarketDropdownOpen(!marketDropdownOpen)}
            className="flex items-center gap-1.5 bg-[#252525] hover:bg-[#333333] px-2.5 py-0.5 rounded text-[11px] font-medium text-white transition-colors cursor-pointer border border-neutral-700"
            aria-label="Select shopping marketplace"
            aria-expanded={marketDropdownOpen}
          >
            {selectedMarketplace === 'GB' ? (
              <span className="text-sm font-semibold">UK</span>
            ) : (
              <>
                <span className="text-sm">{activeMarket.flag}</span>
                <span>{activeMarket.shortName}</span>
              </>
            )}
            <span className="text-[10px] text-[#F36A2E] font-mono">({activeMarket.domain})</span>
            <ChevronDown className="w-3 h-3 text-neutral-400" />
          </button>

          {/* Marketplace Dropdown */}
          {marketDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-60 bg-[#171717] border border-neutral-700 rounded-md shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-1.5 border-b border-neutral-800 text-[10px] uppercase tracking-wider text-neutral-400 font-bold">
                Select Shopping Destination
              </div>
              {(['IN', 'US'] as Marketplace[]).map((key) => {
                const item = MARKETPLACES[key];
                const isSelected = key === selectedMarketplace;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      onSelectMarketplace(key);
                      setMarketDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#F36A2E] text-white font-medium'
                        : 'text-neutral-200 hover:bg-neutral-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{item.flag}</span>
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-neutral-400'}`}>
                          {item.domain}
                        </div>
                      </div>
                    </div>
                    {isSelected && <span className="text-[10px] uppercase font-bold tracking-wider">Active</span>}
                  </button>
                );
              })}
              <div className="p-2 border-t border-neutral-800 text-[10px] text-neutral-400 leading-tight">
                India uses Amazon.in. The US link can use Amazon OneLink to redirect eligible international shoppers to their local Amazon store.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Toggle & Desktop Nav Links */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#171717] hover:text-[#F36A2E] cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => {
              const isActive = currentPath === link.path || currentPath.startsWith(link.path + '/');
              return (
                <button
                  key={link.path}
                  onClick={() => handleNav(link.path)}
                  className={`text-sm tracking-[0.15em] uppercase font-medium cursor-pointer transition-colors relative py-1 ${
                    isActive ? 'text-[#F36A2E] font-bold' : 'text-[#171717] hover:text-[#F36A2E]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#F36A2E]"></span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center: Brand Wordmark */}
        <div className="flex-1 flex justify-center md:justify-center">
          <button
            onClick={() => handleNav('/')}
            className="group flex flex-col items-center cursor-pointer text-center"
            aria-label="OUTFIT FEVER Homepage"
          >
            <div className="flex items-center gap-1.5 font-serif font-black tracking-[0.22em] text-2xl sm:text-3xl uppercase text-[#171717] group-hover:text-[#F36A2E] transition-colors leading-none">
              <span>OUTFIT</span>
              <span className="text-[#F36A2E] inline-block font-sans font-light text-xl">/</span>
              <span>FEVER</span>
            </div>
            <span className="text-[9px] tracking-[0.35em] uppercase text-[#6E675C] mt-1 font-sans font-semibold">
              Curated Amazon Lookbook
            </span>
          </button>
        </div>

        {/* Right: Search and Shopping Marketplace */}
        <div className="flex items-center gap-3">
          {/* Search Trigger / Inline Input */}
          <div className="relative">
            {searchOpen ? (
              <div className="flex items-center bg-white border border-[#171717] rounded-full px-3 py-1 shadow-sm w-44 sm:w-64 animate-in fade-in duration-150">
                <Search className="w-4 h-4 text-neutral-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Search outfits, linen, suits..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full text-xs bg-transparent focus:outline-none text-[#171717]"
                  autoFocus
                />
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    onSearchChange('');
                  }}
                  className="text-neutral-400 hover:text-neutral-700 ml-1 cursor-pointer"
                  aria-label="Clear Search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-[#171717] hover:text-[#F36A2E] cursor-pointer rounded-full hover:bg-[#EAE3D6] transition-colors flex items-center gap-1 text-xs uppercase tracking-wider"
                aria-label="Search Outfits"
              >
                <Search className="w-5 h-5" />
                <span className="hidden lg:inline text-[11px] font-medium tracking-wider">Search</span>
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#F6F1E8] border-b border-[#D8CEBE] px-6 py-6 animate-in slide-in-from-top-4 duration-200 shadow-xl">
          <div className="flex flex-col gap-4">
            <div className="text-[10px] tracking-[0.25em] uppercase text-[#888073] font-bold">
              Navigation
            </div>
            {navLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => handleNav(link.path)}
                className={`text-left text-lg font-serif uppercase tracking-wider py-1.5 border-b border-[#E7DFD1] flex items-center justify-between cursor-pointer ${
                  currentPath === link.path ? 'text-[#F36A2E] font-bold' : 'text-[#171717]'
                }`}
              >
                <span>{link.label}</span>
                <span className="text-xs font-sans text-neutral-400">View &rarr;</span>
              </button>
            ))}

            <div className="pt-2">
              <div className="text-[10px] tracking-[0.25em] uppercase text-[#888073] font-bold mb-2">
                Active Amazon Marketplace
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(MARKETPLACES) as Marketplace[]).map((key) => {
                  const item = MARKETPLACES[key];
                  const isSelected = key === selectedMarketplace;
                  return (
                    <button
                      key={key}
                      onClick={() => onSelectMarketplace(key)}
                      className={`p-2 text-xs rounded border text-left flex items-center gap-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#F36A2E] bg-[#F36A2E] text-white font-bold shadow-sm'
                          : 'border-[#D9CFBE] bg-white/70 text-[#171717] hover:bg-white'
                      }`}
                    >
                      <span className="text-base">{item.flag}</span>
                      <div className="truncate">
                        <div className="text-[11px] leading-tight font-medium">{item.shortName}</div>
                        <div className={`text-[9px] ${isSelected ? 'text-white/80' : 'text-neutral-500'}`}>
                          {item.domain}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E7DFD1] flex justify-between items-center text-xs">
              <button
                onClick={() => handleNav('/affiliate-disclosure')}
                className="text-[#6E675C] hover:text-[#171717] underline text-[11px]"
              >
                Affiliate Disclosure (paid link)
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
