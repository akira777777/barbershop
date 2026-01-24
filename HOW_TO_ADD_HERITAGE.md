# КАК ДОБАВИТЬ HERITAGE SECTION

## ✅ Шаг 1: Импорт уже добавлен
В App.tsx строка 10 уже есть:
```typescript
import { HeritageSection } from './components/AdditionalSections';
```

## ✅ Шаг 2: Добавить компонент на страницу

### Найдите в App.tsx строку 457:
```typescript
      </section>  // <-- это конец секции Barbers
```

### Сразу после этой строки добавьте:
```typescript
      {/* Heritage & Tradition Section */}
      <HeritageSection />
```

### Должно получиться так:
```typescript
      </section>   {/* Конец Barbers */}

      {/* Heritage & Tradition Section */}
      <HeritageSection />

      {/* 6. Location (Dark Theme) */}
      <section className="relative h-[600px] bg-[#12110d] flex items-center" id="contact">
```

## 📍 Точная позиция в файле:

**После строки 457** в файле `App.tsx`

Вставить эти 2 строки:
```
      {/* Heritage & Tradition Section */}
      <HeritageSection />
```

## 🎨 Что будет добавлено:

### Внешний вид секции:
```
╔════════════════════════════════════════════════════════╗
║          HERITAGE & TRADITION                          ║
╠════════════════════╦═══════════════════════════════════╣
║                    ║                                   ║
║  [Vintage Portrait]║    [Barbershop Interior Photo]   ║
║   в рамке с        ║    Old Fade Bastard с текстом    ║
║   золотой каймой   ║    "The Classic Experience"      ║
║                    ║                                   ║
╠════════════════════╩═══════════════════════════════════╣
║  [1] Master     [2] Premium      [3] Timeless         ║
║   Craftsmen        Tools            Service            ║
╚════════════════════════════════════════════════════════╝
```

### Функционал:
- ✨ Split-screen layout (2 колонки на desktop)
- 🖼️ Винтажный портрет слева в декоративной рамке
- 🏪 Интерьер барбершопа справа с текстовым overlay
- 🎨 Hover эффекты: grayscale → color, zoom, rotate
- 📱 Mobile responsive: вертикальный стек
- ⚡ 3 фичи внизу с анимированными иконками

## 🖼️ Используемые изображения:

```
/images/heritage-portrait.jpg  (винтажное фото джентльмена)
/images/barbershop-interior.jpg (интерьер Old Fade Bastard)
```

Оба изображения уже скопированы в папку `public/images/`

## ✅ После интеграции:

1. Сохраните файл App.tsx
2. Vite автоматически перезагрузит страницу
3. Прокрутите вниз до секции Heritage (после барберов)
4. Наведите мышь на изображения для эффектов

---

**Создано**: 2026-01-24
**Изображения**: 2 файла в public/images/
**Компонент**: HeritageSection готов к использованию
