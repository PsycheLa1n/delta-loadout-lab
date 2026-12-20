import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo />
          <span>
            <strong>改枪实验室</strong>
            <small>DELTA LOADOUT LAB</small>
          </span>
        </div>
        <p>
          非官方玩家工具，与腾讯 / 天美无关。枪械、配件与价格为社区示意数据，仅用于展示推荐逻辑；
          游戏内数值、配件可用性与市场价格请以当前版本为准。问卷与标签只保存在你的浏览器本地。
        </p>
      </div>
    </footer>
  );
}
