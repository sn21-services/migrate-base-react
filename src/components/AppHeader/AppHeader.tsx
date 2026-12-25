import { Link } from 'react-router';

import { AuthPathsEnum, useAuthStore } from '@/features/auth';
import { TodoPath } from '@/features/todolist/constants/todo.paths';
import { Button } from 'antd';

const AppHeader = () => {
  const token = useAuthStore(s => s.accessToken);
  const { logout, user } = useAuthStore();

  return (
    <header className="border-b border-gray-100 p-3 fixed top-0 left-0 right-0 z-50 bg-white flex items-center justify-between">
      <section className="flex items-center gap-3">
        <img
          src="https://hcmfpt.vn/vnt_upload/about/FPT_Telecom_logo.svg"
          alt="log-fpt"
          className="h-7.5"
        />
        <span className="uppercase font-semibold">Loyalty management</span>
      </section>

      <section>
        <div className="flex gap-4 items-center">
          {token ? (
            <Button onClick={logout}>Logout</Button>
          ) : (
            <div className="flex  gap-2 items-center font-bold">
              <Link
                className="text-[14px] py-1 px-5 rounded-2xl bg-yellow-800 text-white
                  "
                to={AuthPathsEnum.LOGIN}
              >
                Login
              </Link>
              <Link
                to={AuthPathsEnum.REGISTER}
                className="text-[14px] py-1 px-5 rounded-2xl bg-blue-500 text-white
                  "
              >
                Sign up
              </Link>
            </div>
          )}
          <Link
            className="text-sm inline-block py-1 px-7 rounded-lg bg-slate-950 text-white"
            to={TodoPath.TODO}
          >
            TodoList
          </Link>
          {token ? (
            <Link to="/profile">
              <img
                src={
                  user?.image ??
                  'https://images.icon-icons.com/3446/PNG/512/account_profile_user_avatar_icon_219236.png'
                }
                alt="avatar"
                className="w-10 h-10 rounded-full"
                width={5}
                height={5}
              />
            </Link>
          ) : (
            ''
          )}
        </div>
      </section>
    </header>
  );
};

export default AppHeader;
