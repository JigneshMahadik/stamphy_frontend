import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Gift, QrCode, Store, ArrowRight } from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { SearchInput } from '../../components/ui/SearchInput';
import { FilterSelect } from '../../components/ui/FilterSelect';
import { ShopAvatar } from '../../components/ui/ShopAvatar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStamphy } from '../../store/StamphyContext';

export const ExploreShopsPage: React.FC = () => {
  const { state, getActiveProgramForShop } = useStamphy();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [area, setArea] = useState('all');

  const categories = useMemo(
    () => Array.from(new Set(state.shops.map((s) => s.category))),
    [state.shops]
  );
  const areas = useMemo(
    () => Array.from(new Set(state.shops.map((s) => s.area))),
    [state.shops]
  );

  const filteredShops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.shops.filter((shop) => {
      if (category !== 'all' && shop.category !== category) return false;
      if (area !== 'all' && shop.area !== area) return false;
      if (q) {
        const hay = `${shop.name} ${shop.category} ${shop.area} ${shop.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.shops, search, category, area]);

  return (
    <CustomerLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
              Explore Shops
            </h1>
            <p className="text-sm text-[#777F79] mt-0.5">
              Discover cafés, tea stalls, juice corners, and bakeries offering Stamphy loyalty rewards.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/scan')}>
            <QrCode size={15} />
            Scan Shop QR
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 flex flex-col md:flex-row gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by shop name..."
            className="flex-1"
          />
          <FilterSelect
            value={category}
            onChange={setCategory}
            options={[
              { label: 'All Categories', value: 'all' },
              ...categories.map((c) => ({ label: c, value: c })),
            ]}
            className="md:w-44"
          />
          <FilterSelect
            value={area}
            onChange={setArea}
            options={[
              { label: 'All Locations', value: 'all' },
              ...areas.map((a) => ({ label: a, value: a })),
            ]}
            className="md:w-44"
          />
        </div>

        {/* Shop Cards Grid */}
        {filteredShops.length === 0 ? (
          <EmptyState
            icon={<Store size={22} />}
            title="No shops match your search"
            description="Try clearing your category or locality filters, or scan a shop QR directly at the counter."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setCategory('all');
                  setArea('all');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredShops.map((shop) => {
              const program = getActiveProgramForShop(shop.id);
              return (
                <div
                  key={shop.id}
                  className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <ShopAvatar code={shop.logoCode} size="md" />
                        <div className="min-w-0">
                          <h3 className="text-base font-semibold text-[#171A18] truncate">
                            {shop.name}
                          </h3>
                          <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-[#F1F3F2] text-[#777F79] mt-0.5">
                            {shop.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-[#777F79] flex items-start gap-1.5">
                      <MapPin size={13} className="shrink-0 mt-0.5" />
                      <span>{shop.address}</span>
                    </p>

                    {program && (
                      <div className="mt-4 p-3 rounded-lg bg-[#E8F2EB]/60 border border-[#C9E2D2]">
                        <p className="text-xs font-semibold text-[#171A18] flex items-center gap-1.5">
                          <Gift size={14} className="text-[#3F8F62]" />
                          {program.offerHeadline}
                        </p>
                        <p className="text-xs text-[#777F79] mt-1 leading-relaxed">
                          {program.description}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E1E5E2] flex items-center justify-between gap-2">
                    <span className="text-xs text-[#777F79]">{shop.hours}</span>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/s/${shop.slug}`)}
                    >
                      Visit Shop
                      <ArrowRight size={14} />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};
