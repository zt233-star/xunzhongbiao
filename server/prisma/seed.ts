import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始 seed 数据...');

  // ===== 创建默认管理员 =====
  const adminExists = await prisma.admin.findUnique({ where: { username: 'admin' } });
  if (!adminExists) {
    await prisma.admin.create({
      data: {
        username: 'admin',
        password: await bcrypt.hash('admin123', 10),
        name: '系统管理员',
        role: 'SUPER_ADMIN',
      },
    });
    console.log('✅ 默认管理员已创建 (admin / admin123)');
  }

  // ===== 创建项目数据 =====
  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    const projects = [
      {
        title: '自动驾驶图像标注项目',
        type: 'image',
        description: '为自动驾驶算法提供高质量的道路场景图像标注数据，包括车辆检测、行人识别、车道线分割等多种标注任务。',
        requirements: '车辆框选标注,行人框选标注,车道线语义分割,交通信号灯分类,可行驶区域分割',
        scale: '50万张图片',
        duration: '3个月',
        teamSize: '20-30人',
        settlement: '按量计价',
        deadline: '2026-08-30',
        status: 'RECRUITING',
        priority: 10,
      },
      {
        title: '大模型对话对齐标注（RLHF）',
        type: 'rlhf',
        description: '为大语言模型提供人类偏好反馈标注，对模型生成的多组回复进行质量排序和评价，帮助模型提升对话能力。',
        requirements: '回复质量排序,安全性评估,事实性检查,多轮对话评价,领域知识验证',
        scale: '10万条对话',
        duration: '2个月',
        teamSize: '15-25人',
        settlement: '按条计价',
        deadline: '2026-09-15',
        status: 'RECRUITING',
        priority: 9,
      },
      {
        title: '医疗文本实体识别标注',
        type: 'text',
        description: '对医疗领域的临床文本进行命名实体识别标注，包括疾病名称、药物名称、症状描述、检查指标等实体的提取与分类。',
        requirements: '疾病实体标注,药物实体标注,症状实体标注,检查指标标注,医学术语分类',
        scale: '8万条文本',
        duration: '1.5个月',
        teamSize: '10-15人',
        settlement: '按条计价',
        deadline: '2026-07-31',
        status: 'RECRUITING',
        priority: 8,
      },
      {
        title: '多语种语音识别标注',
        type: 'voice',
        description: '为语音识别模型提供多语种标注数据，包括普通话、粤语、英语三种语言的语音转写和发音标注。',
        requirements: '普通话语音转写,粤语语音转写,英语语音转写,说话人标注,情感标注',
        scale: '20万条语音',
        duration: '4个月',
        teamSize: '30-50人',
        settlement: '按时长计价',
        deadline: '2026-10-30',
        status: 'RECRUITING',
        priority: 7,
      },
      {
        title: '电商商品视频标注',
        type: 'video',
        description: '对电商平台的商品展示视频进行关键帧提取和商品属性标注，包括商品类别、颜色、材质、功能等信息的标注。',
        requirements: '关键帧提取,商品分类标注,属性标注,场景标注,行为标注',
        scale: '5万段视频',
        duration: '2个月',
        teamSize: '15-20人',
        settlement: '按量计价',
        deadline: '2026-08-15',
        status: 'IN_PROGRESS',
        priority: 5,
      },
      {
        title: '3D点云语义分割标注',
        type: '3d',
        description: '对激光雷达采集的3D点云数据进行语义分割标注，为自动驾驶和机器人导航提供空间感知训练数据。',
        requirements: '3D框选标注,点云语义分割,地面标注,建筑物标注,动态物体标注',
        scale: '3万帧点云',
        duration: '3个月',
        teamSize: '10-15人',
        settlement: '按帧计价',
        deadline: '2026-09-30',
        status: 'RECRUITING',
        priority: 6,
      },
      {
        title: '社交媒体情感分析标注',
        type: 'text',
        description: '对社交媒体文本进行情感极性标注和细粒度情感分析，支持产品评价、品牌舆情等多种应用场景。',
        requirements: '情感极性标注,细粒度情感标注,讽刺检测,主题标注,观点抽取',
        scale: '15万条文本',
        duration: '2个月',
        teamSize: '20-25人',
        settlement: '按条计价',
        deadline: '2026-08-20',
        status: 'COMPLETED',
        priority: 3,
      },
      {
        title: '无人机航拍数据采集标注',
        type: 'collection',
        description: '组织专业团队在指定区域进行无人机航拍数据采集和标注，为地理信息系统和城市规划提供高质量遥感数据。',
        requirements: '航拍数据采集,地理要素标注,建筑轮廓标注,植被区域标注,道路网络标注',
        scale: '200平方公里',
        duration: '4个月',
        teamSize: '15-20人',
        settlement: '按面积计价',
        deadline: '2026-11-30',
        status: 'RECRUITING',
        priority: 4,
      },
    ];

    for (const p of projects) {
      await prisma.project.create({ data: p });
    }
    console.log(`✅ 已创建 ${projects.length} 个项目`);
  }

  console.log('🌱 Seed 完成！');
}

main()
  .catch((e) => {
    console.error('Seed 失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
