import type { ArtworkStyle, GalleryArtwork, Product } from '../../domain/models';

export interface StyleCopy {
  name: string;
  tagline: string;
  description: string;
}

/** Chinese editorial copy for the four artistic directions. */
export const STYLE_COPY_ZH: Record<string, StyleCopy> = {
  'classic-painting': {
    name: '经典油画',
    tagline: '油画般的温度，柔和的笔触。',
    description: '层层叠叠的色彩与影棚肖像的安静光泽。适合人与宠物。',
  },
  'minimalist-illustration': {
    name: '极简插画',
    tagline: '安静的形状，大量的留白。',
    description: '平涂的编辑式图形，配一抹有力的强调色。适合现代感的空间。',
  },
  'vintage-editorial': {
    name: '复古编辑',
    tagline: '褪色的印刷，档案般的色调。',
    description: '杂志印刷的质感——陶土色、旧纸与些许颗粒。适合旅行与故事。',
  },
  watercolor: {
    name: '水彩',
    tagline: '柔和的晕染，纸上的光。',
    description: '透明颜料在棉纸上化开。适合轻盈、明亮的房间与温柔的回忆。',
  },
};

export interface ProductCopy {
  name: string;
  shortDescription: string;
  description: string;
  details: string[];
  materials: string;
  leadTime: string;
  variants: Record<string, { label: string; description: string }>;
  frames?: Record<string, { label: string }>;
}

export const PRODUCT_COPY_ZH: Record<string, ProductCopy> = {
  prod_framed_print: {
    name: '装裱艺术版画',
    shortDescription: '档案级艺术微喷，实木手工装裱。',
    description: '作品印在 260gsm 档案级棉纸上，配卡纸与实木画框，到手即可上墙。',
    details: ['260gsm 档案级棉纸', '实木画框，2mm 玻璃', '无酸 50mm 卡纸', '附挂件'],
    materials: '棉纸、FSC 认证橡木或白蜡木、玻璃',
    leadTime: '5–7 个工作日内发出',
    variants: {
      size_a4: { label: 'A4 · 21 × 30 cm', description: '书桌或小墙面' },
      size_a3: { label: 'A3 · 30 × 42 cm', description: '最受欢迎' },
      size_a2: { label: 'A2 · 42 × 59 cm', description: '主墙' },
      size_a1: { label: 'A1 · 59 × 84 cm', description: '画廊尺度' },
    },
    frames: {
      frame_oak: { label: '自然橡木' },
      frame_black: { label: '黑蜡木' },
      frame_walnut: { label: '暖胡桃' },
    },
  },
  prod_canvas: {
    name: '帆布画',
    shortDescription: '画廊包边帆布，实木松木内框。',
    description: '作品印在有纹理的涤棉帆布上，包覆于 38mm 松木内框，无需再加画框。',
    details: ['380gsm 纹理帆布', '镜像包边', '38mm FSC 松木内框', '哑光涂层，可轻拭'],
    materials: '涤棉帆布、FSC 松木、水性颜料',
    leadTime: '5–7 个工作日内发出',
    variants: {
      size_30x40: { label: '30 × 40 cm', description: '小尺寸' },
      size_40x50: { label: '40 × 50 cm', description: '最受欢迎' },
      size_50x70: { label: '50 × 70 cm', description: '大墙面' },
    },
  },
  prod_art_book: {
    name: '艺术画册',
    shortDescription: '亚麻装订，收录作品背后的故事。',
    description: '亚麻精装画册：作品、原始照片与你写下的故事，一起印在无涂布纸上。',
    details: ['亚麻精装，书脊烫印', '40 页 170gsm 无涂布纸', '可完全摊平的装订', '故事页使用编辑排版'],
    materials: '亚麻书板、FSC 无涂布纸、烫金',
    leadTime: '7–10 个工作日内发出',
    variants: {
      size_20: { label: '20 × 20 cm', description: '纪念尺寸' },
      size_28: { label: '28 × 28 cm', description: '茶几尺寸' },
    },
  },
  prod_cushion: {
    name: '亚麻抱枕',
    shortDescription: '水洗亚麻，隐形拉链。',
    description: '作品印在水洗亚麻上，配羽绒芯与隐形拉链。把回忆留在房间里的柔软方式。',
    details: ['正面 100% 水洗亚麻', '背面素色亚麻', '隐形拉链', '含羽绒芯'],
    materials: '水洗亚麻、羽绒芯',
    leadTime: '5–7 个工作日内发出',
    variants: {
      size_45: { label: '45 × 45 cm', description: '标准' },
      size_50: { label: '50 × 50 cm', description: '大号' },
    },
  },
  prod_blanket: {
    name: '织造毛毯',
    shortDescription: '纯棉盖毯，织入你的作品。',
    description: '作品以低饱和色纱线织入棉毯。不只是挂着看，而是真的可以用。',
    details: ['100% 棉，色纱织造', '手工打结流苏', '30°C 可机洗', '礼盒包装'],
    materials: '棉、色纱',
    leadTime: '7–10 个工作日内发出',
    variants: {
      size_130: { label: '130 × 170 cm', description: '盖毯' },
      size_150: { label: '150 × 200 cm', description: '床用' },
    },
  },
  prod_gift_set: {
    name: '礼盒套装',
    shortDescription: '装裱画、画册与卡片，装进一只盒子。',
    description: '完整的心意：一幅 A3 装裱画、对应的艺术画册，以及一张手写卡片，收在亚麻礼盒中。',
    details: ['A3 装裱画（橡木）', '20 × 20 cm 艺术画册', '凸版卡片与信封', '亚麻纪念盒'],
    materials: '棉纸、橡木、亚麻、纸板',
    leadTime: '7–10 个工作日内发出',
    variants: {
      set_standard: { label: '经典套装', description: '版画、画册、卡片' },
      set_deluxe: { label: '豪华套装', description: 'A2 版画、画册、毛毯' },
    },
  },
};

export interface GalleryCopy {
  title: string;
  story: string;
}

export const GALLERY_COPY_ZH: Record<string, GalleryCopy> = {
  gal_waited: {
    title: '等门的狗',
    story: '一幅影棚肖像，画的是那只每天傍晚在门口等他的狗。我们保留了它磨旧的项圈，一如原样。',
  },
  gal_table: {
    title: '桌边的四个人',
    story: '一张周日的家庭合影，没有人想过要把那天写下来。桌子、光线、他们向彼此倾斜的样子。',
  },
  gal_engagement: {
    title: '漫长的订婚',
    story: '两个人等了六年，才等到一间房、一只狗，和一个定下来的日子。画的是他们搬进新居那周拍的照片。',
  },
  gal_venice: {
    title: '淡季的威尼斯',
    story: '十一月，没有排队的人群，水高到要在木板上行走。后来它成了一张贴在厨房墙上的海报。',
  },
  gal_room: {
    title: '穿红袍的舅舅',
    story: '一张舅舅穿着他最喜欢的那件睡袍的照片，在他去世一年后重画。颜色来自他女儿的描述，而不是照片。',
  },
  gal_weather: {
    title: '风暴将至',
    story: '在海边的一周，雨是横着下的。天空是所有人记住的那部分。',
  },
  gal_sunday_horse: {
    title: '一匹叫星期天的马',
    story: '为马厩的门而画，依据的是农场被卖掉之前那个夏天拍下的照片。',
  },
  gal_grandfather: {
    title: '我的祖父，1962',
    story: '一张黑白照片，用油画色重建成一幅作品，挂在原本空无一物的走廊上。',
  },
};

export function localizeStyle(style: ArtworkStyle, lang: string): ArtworkStyle {
  if (lang !== 'zh') return style;
  const copy = STYLE_COPY_ZH[style.id];
  return copy ? { ...style, name: copy.name, tagline: copy.tagline, description: copy.description } : style;
}

export function localizeProduct(product: Product, lang: string): Product {
  if (lang !== 'zh') return product;
  const copy = PRODUCT_COPY_ZH[product.id];
  if (!copy) return product;
  return {
    ...product,
    name: copy.name,
    shortDescription: copy.shortDescription,
    description: copy.description,
    details: copy.details,
    materials: copy.materials,
    leadTime: copy.leadTime,
    variants: product.variants.map((variant) => ({
      ...variant,
      label: copy.variants[variant.id]?.label ?? variant.label,
      description: copy.variants[variant.id]?.description ?? variant.description,
    })),
    frameOptions: product.frameOptions?.map((frame) => ({
      ...frame,
      label: copy.frames?.[frame.id]?.label ?? frame.label,
    })),
  };
}

export function localizeGallery(item: GalleryArtwork, lang: string): GalleryArtwork {
  if (lang !== 'zh') return item;
  const copy = GALLERY_COPY_ZH[item.id];
  return copy ? { ...item, title: copy.title, story: copy.story } : item;
}
